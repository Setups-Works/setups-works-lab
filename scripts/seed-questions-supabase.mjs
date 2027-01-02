/**
 * Seeds the question bank into Postgres (the `questions` table) from the spec
 * files in scripts/seed/. Same specs and idempotency as seed-questions.mjs:
 * slugs that already exist are skipped.
 *
 * Dry run by default — pass --apply to insert. Pass --only=dsa to seed just
 * the DSA set (skipping the JavaScript / React specs).
 *
 * Usage:
 *   node scripts/seed-questions-supabase.mjs                      # preview
 *   node scripts/seed-questions-supabase.mjs --only=dsa --apply   # insert DSA only
 *
 * Needs DATABASE_URL (env, .env.local or .env).
 */
import { readFileSync } from "node:fs";
import postgres from "postgres";
import { SPECS, assertUniqueTitles, buildDoc } from "./seed/build-doc.mjs";
import { DSA_SPECS } from "./seed/dsa-specs.mjs";

const APPLY = process.argv.includes("--apply");
const SELECTED = process.argv.includes("--only=dsa") ? DSA_SPECS : SPECS;

function loadEnv(name) {
  if (process.env[name]) return process.env[name];
  for (const file of [".env.local", ".env"]) {
    try {
      const match = readFileSync(file, "utf8").match(new RegExp(`^${name}="?([^"\\n]+)"?`, "m"));
      if (match) return match[1];
    } catch {
      // try the next file
    }
  }
  throw new Error(`${name} not found in env, .env.local or .env`);
}

/** Map a question doc to the Postgres `questions` columns. */
function toRow(sql, doc) {
  return {
    slug: doc.slug,
    title: doc.title,
    difficulty: doc.difficulty,
    category: doc.category,
    tags: doc.tags,
    companies: doc.companies,
    description: doc.description,
    examples: sql.json(doc.examples),
    constraints: doc.constraints,
    starter_code: sql.json(doc.starterCode),
    test_cases: sql.json(doc.testCases),
    solution: doc.solution ? doc.solution.replaceAll("\0", "\\0") : null,
    editorial: doc.editorial ?? null,
    hints: doc.hints,
    is_published: doc.isPublished,
    source: doc.source,
    stats: sql.json(doc.stats),
  };
}

async function main() {
  assertUniqueTitles();
  const databaseUrl = loadEnv("DATABASE_URL");
  const parsed = new URL(databaseUrl);
  console.log(
    `Target: ${parsed.host}${parsed.pathname} · ${APPLY ? "APPLY" : "dry run (pass --apply to insert)"}`,
  );
  console.log(`Specs loaded: ${SELECTED.length}`);

  const sql = postgres(databaseUrl, { max: 1 });
  try {
    const existing = await sql`SELECT slug FROM questions`;
    const have = new Set(existing.map((r) => r.slug));

    const rows = [];
    const failures = [];
    let skipped = 0;
    for (const spec of SELECTED) {
      try {
        const doc = buildDoc(spec);
        if (have.has(doc.slug)) skipped++;
        else rows.push(toRow(sql, doc));
      } catch (e) {
        failures.push(`${spec.title}: ${e.message}`);
      }
    }

    const byDifficulty = {};
    for (const r of rows) byDifficulty[r.difficulty] = (byDifficulty[r.difficulty] ?? 0) + 1;
    console.log(
      `To create: ${rows.length} ${JSON.stringify(byDifficulty)} · Already present: ${skipped} · Failed: ${failures.length}`,
    );
    for (const f of failures) console.log(`  ✗ ${f}`);

    if (!APPLY || rows.length === 0) return;
    for (let i = 0; i < rows.length; i += 25) {
      const batch = rows.slice(i, i + 25);
      await sql`
        INSERT INTO questions ${sql(
          batch,
          "slug",
          "title",
          "difficulty",
          "category",
          "tags",
          "companies",
          "description",
          "examples",
          "constraints",
          "starter_code",
          "test_cases",
          "solution",
          "editorial",
          "hints",
          "is_published",
          "source",
          "stats",
        )}
      `;
    }
    console.log(`Inserted ${rows.length} questions.`);
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
