/**
 * Integration test for Drizzle PostgreSQL migrations (TASK-02).
 *
 * Verifies against an already-migrated empty Postgres at DATABASE_URL:
 *   1. All 53 tables from supabase/migrations/0001-0021 exist in `public`.
 *   2. No foreign keys reference Supabase's `auth` schema.
 *   3. Row-level security is off on all app tables for plain Postgres.
 *   4. All SQL RPC functions and the `set_updated_at` trigger work.
 *
 * Usage:
 *   DATABASE_URL=postgresql://lab:lab@127.0.0.1:5433/lab node scripts/test-db-migrations.mjs
 */
import assert from "node:assert/strict";
import postgres from "postgres";

const EXPECTED_TABLES = [
  "ai_chats",
  "ai_tool_runs",
  "ai_usage",
  "badges",
  "blog_posts",
  "bookmarks",
  "bug_reports",
  "companies",
  "contests",
  "coupon_redemptions",
  "coupons",
  "course_bundle_items",
  "course_bundles",
  "course_certificates",
  "course_enrollments",
  "course_lessons",
  "course_orders",
  "course_reviews",
  "course_sections",
  "course_wishlist",
  "courses",
  "crawler_hits",
  "daily_activity",
  "discussions",
  "feature_access",
  "feedback",
  "follows",
  "frontend_challenges",
  "gen_usage",
  "job_applications",
  "lesson_notes",
  "lesson_progress",
  "lesson_questions",
  "lms_email_log",
  "notes",
  "progress",
  "prompt_templates",
  "qa_contributors",
  "questions",
  "quiz_attempts",
  "quiz_questions",
  "razorpay_plans",
  "referral_codes",
  "referrals",
  "roadmaps",
  "site_config",
  "spaced_repetition",
  "submissions",
  "subscriptions",
  "user_badges",
  "users",
  "webauthn_credentials",
  "webhook_events",
].sort();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is required.");
  process.exit(1);
}

const sql = postgres(databaseUrl, { max: 1 });
try {
  // 1. Table count and names
  const tableRows = await sql`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `;
  const actualTables = tableRows.map((r) => r.table_name);
  assert.deepEqual(
    actualTables,
    EXPECTED_TABLES,
    `Expected ${EXPECTED_TABLES.length} tables, got ${actualTables.length}`,
  );
  console.log(`PASS: All ${actualTables.length} tables exist in public schema.`);

  // 2. No foreign keys referencing auth schema
  const authFks = await sql`
    SELECT tc.table_name, tc.constraint_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.constraint_column_usage ccu
      ON tc.constraint_name = ccu.constraint_name
      AND tc.constraint_schema = ccu.constraint_schema
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND ccu.table_schema = 'auth'
  `;
  assert.equal(authFks.length, 0, `Unexpected auth schema FKs: ${JSON.stringify(authFks)}`);
  console.log("PASS: No foreign keys reference auth schema.");

  // 3. RLS is disabled on all public tables
  const rlsRows = await sql`
    SELECT relname
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity = true
  `;
  assert.equal(rlsRows.length, 0, `Unexpected RLS-enabled tables: ${JSON.stringify(rlsRows)}`);
  console.log("PASS: Row-level security is off on all public tables.");

  // 4. Exercise every SQL function and trigger inside a rolled-back transaction
  const ROLLBACK = Symbol("rollback");
  try {
    await sql.begin(async (tx) => {
      const [user] = await tx`
        INSERT INTO users (name, username, email)
        VALUES ('Migration Test', 'mig-test-user', 'mig-test@example.com')
        RETURNING id, updated_at
      `;
      const [question] = await tx`
        INSERT INTO questions (slug, title, difficulty, category, description)
        VALUES ('mig-test-q', 'Migration Test Q', 'Easy', 'Arrays', 'Test')
        RETURNING id
      `;
      const [challenge] = await tx`
        INSERT INTO frontend_challenges (slug, title, difficulty, tech)
        VALUES ('mig-test-ch', 'Migration Test Ch', 'Easy', 'React')
        RETURNING id
      `;
      const [coupon] = await tx`
        INSERT INTO coupons (code, type, value, max_redemptions)
        VALUES ('MIGTEST10', 'percent', 10, 1)
        RETURNING id
      `;

      // increment_ai_usage
      const [ai1] = await tx`SELECT increment_ai_usage(${user.id}, '2027-01') AS used`;
      const [ai2] = await tx`SELECT increment_ai_usage(${user.id}, '2027-01') AS used`;
      assert.equal(ai1.used, 1);
      assert.equal(ai2.used, 2);

      // increment_gen_usage
      const [gen1] = await tx`SELECT increment_gen_usage(${user.id}, '2027-01', 3) AS count`;
      assert.equal(gen1.count, 3);

      // increment_daily_activity
      await tx`SELECT increment_daily_activity(${user.id}, '2027-01-02', 2, 1, 25)`;
      const [da] = await tx`
        SELECT submissions, accepted, xp_earned
        FROM daily_activity
        WHERE user_id = ${user.id} AND date = '2027-01-02'
      `;
      assert.equal(da.submissions, 2);
      assert.equal(da.accepted, 1);
      assert.equal(da.xp_earned, 25);

      // increment_question_stats
      await tx`SELECT increment_question_stats(${question.id}, 4, 2)`;
      const [qAfter] = await tx`SELECT stats FROM questions WHERE id = ${question.id}`;
      assert.equal(qAfter.stats.submissions, 4);
      assert.equal(qAfter.stats.accepted, 2);

      // increment_coupon_usage (respects max_redemptions = 1)
      await tx`SELECT increment_coupon_usage(${coupon.id}, 1)`;
      await tx`SELECT increment_coupon_usage(${coupon.id}, 1)`;
      const [cAfter] = await tx`SELECT used_count FROM coupons WHERE id = ${coupon.id}`;
      assert.equal(cAfter.used_count, 1);

      // increment_challenge_stats
      await tx`SELECT increment_challenge_stats(${challenge.id}, 3, 1)`;
      const [chAfter] = await tx`SELECT stats FROM frontend_challenges WHERE id = ${challenge.id}`;
      assert.equal(chAfter.stats.attempts, 3);
      assert.equal(chAfter.stats.completed, 1);

      // crawler_hit_summary + prune_crawler_hits
      await tx`
        INSERT INTO crawler_hits (path, crawler, verified, method)
        VALUES ('/problems', 'GPTBot', true, 'ip-range')
      `;
      await tx`
        INSERT INTO crawler_hits (path, crawler, verified, method, created_at)
        VALUES ('/old', 'OldBot', false, 'none', now() - interval '120 days')
      `;
      const [summaryRow] = await tx`
        SELECT crawler_hit_summary(now() - interval '1 day') AS summary
      `;
      assert.equal(summaryRow.summary.total, 1);
      assert.equal(summaryRow.summary.byCrawler[0]._id, "GPTBot");
      await tx`SELECT prune_crawler_hits()`;
      const [remainingHits] = await tx`SELECT count(*)::int AS count FROM crawler_hits`;
      assert.equal(remainingHits.count, 1);

      // set_updated_at trigger check (28 triggers expected)
      const [triggerCount] = await tx`
        SELECT count(*)::int AS count
        FROM information_schema.triggers
        WHERE trigger_schema = 'public' AND action_statement LIKE '%set_updated_at%'
      `;
      assert.equal(triggerCount.count, 28, `Expected 28 set_updated_at triggers, got ${triggerCount.count}`);

      throw ROLLBACK;
    });
  } catch (err) {
    if (err !== ROLLBACK) throw err;
  }

  console.log("PASS: All 8 SQL functions and 28 set_updated_at triggers verified.");
} finally {
  await sql.end({ timeout: 5 });
}
