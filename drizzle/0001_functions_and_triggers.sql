-- Extensions, updated_at trigger helper, triggers, and RPC SQL functions
-- mirrored from supabase/migrations/0001, 0003, 0004, 0007-0011, and 0016.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
-- Core triggers (0001)
DROP TRIGGER IF EXISTS t_users_updated ON users;
CREATE TRIGGER t_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_questions_updated ON questions;
CREATE TRIGGER t_questions_updated BEFORE UPDATE ON questions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_submissions_updated ON submissions;
CREATE TRIGGER t_submissions_updated BEFORE UPDATE ON submissions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_subscriptions_updated ON subscriptions;
CREATE TRIGGER t_subscriptions_updated BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_coupons_updated ON coupons;
CREATE TRIGGER t_coupons_updated BEFORE UPDATE ON coupons FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_feedback_updated ON feedback;
CREATE TRIGGER t_feedback_updated BEFORE UPDATE ON feedback FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_site_config_updated ON site_config;
CREATE TRIGGER t_site_config_updated BEFORE UPDATE ON site_config FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
-- Content triggers (0003)
DROP TRIGGER IF EXISTS t_notes_updated ON notes;
CREATE TRIGGER t_notes_updated BEFORE UPDATE ON notes FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_bookmarks_updated ON bookmarks;
CREATE TRIGGER t_bookmarks_updated BEFORE UPDATE ON bookmarks FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_progress_updated ON progress;
CREATE TRIGGER t_progress_updated BEFORE UPDATE ON progress FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_daily_activity_updated ON daily_activity;
CREATE TRIGGER t_daily_activity_updated BEFORE UPDATE ON daily_activity FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_spaced_repetition_updated ON spaced_repetition;
CREATE TRIGGER t_spaced_repetition_updated BEFORE UPDATE ON spaced_repetition FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_discussions_updated ON discussions;
CREATE TRIGGER t_discussions_updated BEFORE UPDATE ON discussions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_contests_updated ON contests;
CREATE TRIGGER t_contests_updated BEFORE UPDATE ON contests FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_roadmaps_updated ON roadmaps;
CREATE TRIGGER t_roadmaps_updated BEFORE UPDATE ON roadmaps FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_companies_updated ON companies;
CREATE TRIGGER t_companies_updated BEFORE UPDATE ON companies FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_badges_updated ON badges;
CREATE TRIGGER t_badges_updated BEFORE UPDATE ON badges FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_blog_posts_updated ON blog_posts;
CREATE TRIGGER t_blog_posts_updated BEFORE UPDATE ON blog_posts FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
-- AI, QA and Careers triggers (0004)
DROP TRIGGER IF EXISTS t_frontend_challenges_updated ON frontend_challenges;
CREATE TRIGGER t_frontend_challenges_updated BEFORE UPDATE ON frontend_challenges FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_job_applications_updated ON job_applications;
CREATE TRIGGER t_job_applications_updated BEFORE UPDATE ON job_applications FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_bug_reports_updated ON bug_reports;
CREATE TRIGGER t_bug_reports_updated BEFORE UPDATE ON bug_reports FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_qa_contributors_updated ON qa_contributors;
CREATE TRIGGER t_qa_contributors_updated BEFORE UPDATE ON qa_contributors FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_prompt_templates_updated ON prompt_templates;
CREATE TRIGGER t_prompt_templates_updated BEFORE UPDATE ON prompt_templates FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_feature_access_updated ON feature_access;
CREATE TRIGGER t_feature_access_updated BEFORE UPDATE ON feature_access FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_ai_chats_updated ON ai_chats;
CREATE TRIGGER t_ai_chats_updated BEFORE UPDATE ON ai_chats FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_ai_tool_runs_updated ON ai_tool_runs;
CREATE TRIGGER t_ai_tool_runs_updated BEFORE UPDATE ON ai_tool_runs FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_ai_usage_updated ON ai_usage;
CREATE TRIGGER t_ai_usage_updated BEFORE UPDATE ON ai_usage FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS t_gen_usage_updated ON gen_usage;
CREATE TRIGGER t_gen_usage_updated BEFORE UPDATE ON gen_usage FOR EACH ROW EXECUTE FUNCTION set_updated_at();
--> statement-breakpoint
-- Atomic AI usage counter increment (0007)
CREATE OR REPLACE FUNCTION increment_ai_usage(p_user uuid, p_period text)
RETURNS integer
LANGUAGE sql
AS $$
  INSERT INTO ai_usage (user_id, period, used)
  VALUES (p_user, p_period, 1)
  ON CONFLICT (user_id, period)
    DO UPDATE SET used = ai_usage.used + 1, updated_at = now()
  RETURNING used;
$$;
--> statement-breakpoint
-- Atomic generation usage counter increment (0007)
CREATE OR REPLACE FUNCTION increment_gen_usage(p_user uuid, p_period text, p_count integer)
RETURNS integer
LANGUAGE sql
AS $$
  INSERT INTO gen_usage (user_id, period, count)
  VALUES (p_user, p_period, p_count)
  ON CONFLICT (user_id, period)
    DO UPDATE SET count = gen_usage.count + p_count, updated_at = now()
  RETURNING count;
$$;
--> statement-breakpoint
-- Atomic daily-activity upsert (0008)
CREATE OR REPLACE FUNCTION increment_daily_activity(
  p_user uuid,
  p_date text,
  p_submissions integer,
  p_accepted integer,
  p_xp integer
)
RETURNS void
LANGUAGE sql
AS $$
  INSERT INTO daily_activity (user_id, date, submissions, accepted, xp_earned)
  VALUES (p_user, p_date, p_submissions, p_accepted, p_xp)
  ON CONFLICT (user_id, date) DO UPDATE SET
    submissions = daily_activity.submissions + p_submissions,
    accepted    = daily_activity.accepted + p_accepted,
    xp_earned   = daily_activity.xp_earned + p_xp,
    updated_at  = now();
$$;
--> statement-breakpoint
-- Atomic increment of a question's stats jsonb counters (0009)
CREATE OR REPLACE FUNCTION increment_question_stats(
  p_question uuid,
  p_submissions integer,
  p_accepted integer
)
RETURNS void
LANGUAGE sql
AS $$
  UPDATE questions
  SET stats = jsonb_set(
        jsonb_set(
          coalesce(stats, '{}'::jsonb),
          '{submissions}',
          to_jsonb(coalesce((stats->>'submissions')::int, 0) + p_submissions)
        ),
        '{accepted}',
        to_jsonb(coalesce((stats->>'accepted')::int, 0) + p_accepted)
      ),
      updated_at = now()
  WHERE id = p_question;
$$;
--> statement-breakpoint
-- Atomic coupon used_count increment with headroom check (0010)
-- p_max < 0 means unlimited redemptions.
CREATE OR REPLACE FUNCTION increment_coupon_usage(p_coupon uuid, p_max integer)
RETURNS void
LANGUAGE sql
AS $$
  UPDATE coupons
  SET used_count = used_count + 1, updated_at = now()
  WHERE id = p_coupon AND (p_max < 0 OR used_count < p_max);
$$;
--> statement-breakpoint
-- Atomic increment of a frontend challenge's stats jsonb counters (0011)
CREATE OR REPLACE FUNCTION increment_challenge_stats(
  p_challenge uuid,
  p_attempts integer,
  p_completed integer
)
RETURNS void
LANGUAGE sql
AS $$
  UPDATE frontend_challenges
  SET stats = jsonb_set(
        jsonb_set(
          coalesce(stats, '{}'::jsonb),
          '{attempts}',
          to_jsonb(coalesce((stats->>'attempts')::int, 0) + p_attempts)
        ),
        '{completed}',
        to_jsonb(coalesce((stats->>'completed')::int, 0) + p_completed)
      ),
      updated_at = now()
  WHERE id = p_challenge;
$$;
--> statement-breakpoint
-- Crawler hit aggregates for the admin dashboard (0016)
CREATE OR REPLACE FUNCTION public.crawler_hit_summary(since timestamptz)
RETURNS jsonb
LANGUAGE sql
STABLE
AS $$
  SELECT jsonb_build_object(
    'total', (SELECT count(*) FROM public.crawler_hits WHERE created_at >= since),
    'byCrawler', coalesce((
      SELECT jsonb_agg(jsonb_build_object('_id', crawler, 'hits', hits, 'verified', verified) ORDER BY hits DESC)
      FROM (
        SELECT crawler, count(*) AS hits, count(*) FILTER (WHERE verified) AS verified
        FROM public.crawler_hits WHERE created_at >= since GROUP BY crawler
      ) c
    ), '[]'::jsonb),
    'topPaths', coalesce((
      SELECT jsonb_agg(jsonb_build_object('_id', path, 'hits', hits) ORDER BY hits DESC)
      FROM (
        SELECT path, count(*) AS hits
        FROM public.crawler_hits WHERE created_at >= since
        GROUP BY path ORDER BY hits DESC LIMIT 10
      ) p
    ), '[]'::jsonb)
  );
$$;
--> statement-breakpoint
-- Cleanup helper replacing the Mongo TTL index (0016)
CREATE OR REPLACE FUNCTION public.prune_crawler_hits()
RETURNS void
LANGUAGE sql
AS $$
  DELETE FROM public.crawler_hits WHERE created_at < now() - interval '90 days';
$$;
