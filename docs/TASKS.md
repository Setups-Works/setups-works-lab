# Tasks

The plan for moving Setups Works Lab to Docker, PostgreSQL, Better Auth and [Setups Works UI](https://ui.setups.works/).

**To run a task,** give its name to a coding agent, for example `TASK-01: Fix CI and run the app in Docker`. The agent follows [AGENTS.md](../AGENTS.md), and [DESIGN.md](../DESIGN.md) for anything visual. One task is one branch and one pull request.

| Task | Area | Start after |
|---|---|---|
| [TASK-01: Fix CI and run the app in Docker](#task-01) | Docker | Nothing |
| [TASK-02: Set up PostgreSQL with Drizzle](#task-02) | Database | TASK-01 |
| [TASK-03: Move problems, contests and community data to Drizzle](#task-03) | Database | TASK-02 |
| [TASK-04: Move courses, orders and billing data to Drizzle](#task-04) | Database | TASK-02 |
| [TASK-05: Move AI, admin and user data to Drizzle](#task-05) | Database | TASK-03, TASK-04 |
| [TASK-06: Replace Supabase Auth with Better Auth](#task-06) | Auth | TASK-05 |
| [TASK-07: Replace Supabase Storage, Upstash and Vercel services](#task-07) | Docker | TASK-01 |
| [TASK-08: Remove Supabase and prepare the move to production](#task-08) | Docker | TASK-06, TASK-07 |
| [TASK-09: Install Setups Works UI and rebuild the app shell](#task-09) | Design | TASK-01 |
| [TASK-10: Redesign the learner screens](#task-10) | Design | TASK-09 |
| [TASK-11: Redesign courses, billing, sign-in and settings](#task-11) | Design | TASK-09 |
| [TASK-12: Redesign the admin console](#task-12) | Design | TASK-09 |
| [TASK-13: Redesign the public pages](#task-13) | Design | TASK-09 |
| [TASK-14: Finish the architecture and run the final check](#task-14) | Architecture | TASK-08, TASK-10, TASK-11, TASK-12, TASK-13 |

Tasks that do not wait for each other can run at the same time, for example the database tasks and the design tasks.

<a id="task-01"></a>

## TASK-01: Fix CI and run the app in Docker

Green CI, a production Dockerfile and one command that starts the app with Postgres and Redis.

**Start after:** nothing

### Do

1. Fix the type error at `e2e/lms.spec.ts:128` (cast through `unknown`). It stops CI before tests and build run.
2. Add `output: "standalone"` to `next.config.ts`.
3. Write a multi-stage `Dockerfile` on a Node 22 slim image: deps, build, runner. Run as a non-root user, copy `.next/standalone`, `.next/static` and `public`, and add a `HEALTHCHECK`.
4. Write `.dockerignore` (at least `.git`, `node_modules`, `.next`, `.env*`, `test-results`, `coverage`).
5. Add `GET /api/health`. It returns 200 when the server is up, needs no session (add it to `PUBLIC_PREFIXES` in `src/middleware.ts`) and shows no configuration values.
6. Write `compose.yaml` with `app`, `postgres` and `redis`, named volumes and health checks. Write `compose.dev.yaml` for running only Postgres and Redis while `npm run dev` runs on the host.
7. Add a CI job that builds the image, starts it and calls `/api/health`.
8. Add a "Run with Docker" section to `README.md` and the new variables to `.env.example`.

### Rules

- `NEXT_PUBLIC_*` values are fixed at build time. Pass them as build arguments and say so in the README.
- Secrets are read at run time only. Never use `ARG` or `ENV` for a secret, and never copy a `.env` file into the image.
- The app still uses Supabase after this task. Postgres and Redis start, but the app does not use them yet.

### Done when

- [ ] CI is green, including tests and build.
- [ ] `docker compose up --build` starts all services as healthy.
- [ ] `curl localhost:3000/api/health` returns 200.
- [ ] The home page and `/problems` open from the container.
- [ ] Checked by a person (agents leave this unticked): Run docker compose up --build, then open localhost:3000.

<a id="task-02"></a>

## TASK-02: Set up PostgreSQL with Drizzle

Drizzle schema for every table, migrations that work on plain Postgres, and seed scripts.

**Start after:** TASK-01

### Do

1. Add `drizzle-orm` and `drizzle-kit`. The `postgres` driver is already installed.
2. Create `src/core/db/client.ts` (one pooled connection from `DATABASE_URL`, safe across hot reloads) and `src/core/db/schema/*.ts`, one file per module, covering every table in `supabase/migrations/0001` to `0021`.
3. Create `drizzle/` migrations that build the full database on an empty plain Postgres, including indexes, checks, triggers and the SQL functions the app calls with `.rpc()`.
4. Remove the dependence on Supabase's `auth.users`: migrations `0005` and `0012` have foreign keys to it. In the new schema they point at `public.users`.
5. Add scripts: `db:generate`, `db:migrate`, `db:studio`. Run migrations as a separate one-off compose service, not when the app starts.
6. Port `scripts/seed-questions-supabase.mjs` and `scripts/seed-demo-course.mjs` to `DATABASE_URL`.
7. Add a Postgres service to CI and an integration test that migrates an empty database and calls each SQL function once.

### Rules

- Do not change any service yet. Supabase code keeps working.
- Until TASK-08, `DATABASE_URL` points at the same Postgres that Supabase uses (locally `npx supabase start`), so old and new code share one set of data. Never point the two at different databases.
- Do not run the new baseline migration on an existing Supabase database. Mark it as already applied there, and write down how.
- Supabase turns on row level security with no policies. The app's role must own the tables, or RLS must be off in the new schema, or every query returns nothing.

### Done when

- [ ] `npm run db:migrate` works on an empty `postgres` container.
- [ ] `npm run seed` fills the questions.
- [ ] The integration test passes in CI.
- [ ] The table count matches the Supabase migrations.
- [ ] Checked by a person (agents leave this unticked): Run db:migrate then seed, and look at the tables in db:studio.

<a id="task-03"></a>

## TASK-03: Move problems, contests and community data to Drizzle

Replace Supabase queries in problem solving, gamification, contests and community.

**Start after:** TASK-02

### Do

1. Convert `src/modules/problems`, `src/modules/community`, `src/services/gamification`, `src/services/contests.ts` and `src/services/stats.ts`.
2. Convert the API routes that query Supabase directly: bookmarks, notes, discussions, follow, questions, revision, weakness, search, daily-plan and interview. Move each query into its module's `services/`; routes should not contain queries.
3. Convert `increment_question_stats`, `increment_challenge_stats` and `increment_daily_activity` calls.
4. Add integration tests for submitting a solution, streaks, bookmarks, voting and contest scoring.

### Rules

- Read "Moving a query from Supabase to Drizzle" in `AGENTS.md` first.
- Exported function names and API responses stay the same.

### Done when

- [ ] `git grep -l supabase` finds nothing in the files listed above.
- [ ] Tests pass against a real Postgres.
- [ ] Solving a problem gives XP and a streak as before.
- [ ] Checked by a person (agents leave this unticked): Solve one problem, add a bookmark and a note, and post in the forum.

<a id="task-04"></a>

## TASK-04: Move courses, orders and billing data to Drizzle

Replace Supabase queries in the LMS and in everything that handles money.

**Start after:** TASK-02

### Do

1. Convert `src/modules/lms` and `src/modules/billing`, including analytics, bundles, certificates, quizzes, referrals, orders, coupons, subscriptions, the ledger and webhook events.
2. Convert `learn/courses/[id]/coupon` and `subscription/start-trial` routes.
3. Wrap each purchase, refund, enrolment and coupon redemption in one database transaction.
4. Add integration tests: paid order enrols once, the same webhook delivered twice changes nothing the second time, a coupon cannot pass its limit under parallel use, and a refund removes access.

### Rules

- Prices, tax, refund rules and Razorpay signature checks do not change.
- Keep money in the units the tables already use. Never pass money through floating-point maths.
- Do not call Razorpay inside an open database transaction.
- Use Razorpay test keys only.

### Done when

- [ ] `git grep -l supabase` finds nothing in `src/modules/lms` and `src/modules/billing`.
- [ ] All four integration tests above pass.
- [ ] A test-mode purchase, refund and coupon work from start to end.
- [ ] Checked by a person (agents leave this unticked): Buy a course with a Razorpay test card, then refund it from admin.

<a id="task-05"></a>

## TASK-05: Move AI, admin and user data to Drizzle

Replace every remaining Supabase database query.

**Start after:** TASK-03, TASK-04

### Do

1. Convert `src/modules/ai`, `src/modules/admin` and `src/modules/identity/services`.
2. Convert all remaining routes and pages that call `supabaseAdmin()` for data, including admin settings, features, prompts, submissions, beta, onboarding, blog cover, newsletter unsubscribe and AI chat.
3. Leave only Supabase Auth and Supabase Storage calls. List them in the PR.

### Rules

- Admin routes keep their admin check. Add a test that a normal user gets 403 and a signed-out visitor gets 401.
- AI credit limits must hold when two requests arrive at once.

### Done when

- [ ] `git grep -nE '\.(from|rpc)\(' src` shows no Supabase database call.
- [ ] Every admin page loads real data.
- [ ] Tests pass.
- [ ] Checked by a person (agents leave this unticked): Open each admin page and check that figures and lists load.

<a id="task-06"></a>

## TASK-06: Replace Supabase Auth with Better Auth

Email, Google, GitHub and passkey sign-in on our own Postgres, keeping existing passwords.

**Start after:** TASK-05

### Do

1. Add Better Auth with the Drizzle adapter, mapped onto the existing `users` table. Keep UUID ids so every foreign key stays valid. Add `sessions`, `accounts` and `verifications` tables.
2. Support all current ways in: email and password, Google, GitHub, Google One Tap, passkeys and password reset by email (through the existing SMTP code).
3. Keep `auth()`, `getSession()`, `requireUser()` and `requireAdmin()` returning the same shape, so the pages that call them do not change.
4. Keep existing behaviour: banned users are signed out, `ADMIN_EMAILS` get the admin role, reCAPTCHA on sign-up, rate limits, onboarding redirect.
5. Write `scripts/migrate/auth-users.mjs`. It copies users, bcrypt password hashes and linked Google and GitHub accounts from Supabase's `auth` schema. It can run twice safely and has a dry-run mode.
6. Verify old bcrypt hashes so people keep their passwords.
7. Point the `users` and `webauthn_credentials` foreign keys away from `auth.users`, and carry existing passkeys over.
8. Update middleware. It may check that a session cookie exists; the real check happens on the server.

### Rules

- Read the current Better Auth documentation before writing code. Do not rely on memory.
- `role`, `plan` and `banned` must never be settable from the browser.
- Link a Google or GitHub account to an existing user only when that provider has verified the email.
- Password reset gives the same answer whether or not the email exists.
- Everyone is signed out once when this goes live. Say so in the PR.

### Done when

- [ ] `git grep -n 'supabase.auth\|auth.admin'` finds nothing in `src`.
- [ ] Tests cover sign-up, sign-in with a migrated password, wrong password, reset, sign-out, banned user and admin access.
- [ ] The script's dry run on a copy of the data reports matching user counts.
- [ ] Checked by a person (agents leave this unticked): Sign up, sign out, sign in, reset the password, and add a passkey.

<a id="task-07"></a>

## TASK-07: Replace Supabase Storage, Upstash and Vercel services

Files, cache, rate limits, scheduled jobs and analytics all work inside Docker.

**Start after:** TASK-01

### Do

1. Rewrite `src/lib/storage.ts` with a small storage interface and a driver that writes to a Docker volume. Serve public files (`avatars`, `covers`, `newsletter`) from a route with correct content types and cache headers.
2. Serve `resumes` only through the existing admin route, after an admin check, as a download.
3. Replace `@upstash/redis` and `@upstash/ratelimit` with a normal Redis client using `REDIS_URL`. Keep the exported functions of `src/lib/redis.ts` and `src/lib/rate-limit.ts`, and the in-memory fallback for local work.
4. Run `/api/cron/lms-emails` daily from a small `cron` service in `compose.yaml` in place of Vercel Cron.
5. Remove `@vercel/analytics`, `@vercel/speed-insights` and `vercel.json`, and their hosts from the CSP.
6. Add a reverse proxy service with HTTPS. Its timeouts must allow the longest routes (120 seconds for submissions) and it must pass the real client address, which rate limits depend on.
7. Write `scripts/migrate/storage.mjs` to copy files out of Supabase Storage and update saved URLs. It can run twice safely and has a dry-run mode.

### Rules

- Build file names on the server. Reject `..`, slashes and unknown buckets.
- Check type and size on the server. Do not serve uploaded SVG or HTML inline.
- Trust forwarded address headers only from our own proxy.

### Done when

- [ ] Upload and view an avatar; it is still there after `docker compose restart`.
- [ ] A signed-out visitor cannot open a résumé.
- [ ] Rate limits hold across two app containers.
- [ ] The cron service runs the email job.
- [ ] Checked by a person (agents leave this unticked): Upload a profile photo, restart Docker, and check it is still there.

<a id="task-08"></a>

## TASK-08: Remove Supabase and prepare the move to production

No Supabase left, plus a tested script and written steps for moving live data.

**Start after:** TASK-06, TASK-07

### Do

1. Delete `src/lib/supabase`, the `supabase/` folder, the `@supabase/*` and `supabase` packages, the `@supabase` registry in `components.json` and the Supabase variables.
2. Write `scripts/migrate/data.mjs`, or documented `pg_dump` and `pg_restore` steps, to move all application tables into the new Postgres. Finish with a row count for each table on both sides.
3. Write `docs/DEPLOY.md`: first install, environment variables, HTTPS, updating, daily backups, restoring a backup, and rolling back.
4. Write `docs/CUTOVER.md`: step-by-step order for the live move, including stopping writes, final copy, checks, switching DNS, updating the Razorpay webhook and the Google and GitHub callback URLs, and how to go back.
5. Add a backup service or script, and prove a restore works.
6. Archive `MIGRATION.md` and `MIGRATION-PREVIEW.md` under `docs/archive/`.

### Rules

- Do not connect to the production database or run the live move. The repository owner does that.
- Test with a copy or with seeded data, and never commit real user data.

### Done when

- [ ] `git grep -il supabase` finds only `docs/`.
- [ ] A fresh clone runs with `docker compose up` and no outside account.
- [ ] Row counts match after a test move.
- [ ] A backup was restored into an empty database.
- [ ] Checked by a person (agents leave this unticked): Delete all Supabase keys from your .env and check the app still works.

<a id="task-09"></a>

## TASK-09: Install Setups Works UI and rebuild the app shell

Every base component comes from ui.setups.works, with the new sidebar and top bar.

**Start after:** TASK-01

### Do

1. Name the registry in `components.json` as `@setupsworks` and add `@setupsworks/theme`, `@setupsworks/agent-skill` and the components the app needs.
2. Replace every file in `src/components/ui` that the registry also has with the registry version, then fix the callers.
3. Replace those it does not have: `alert` with `callout`, `alert-dialog` with `confirm-dialog`, `dropdown-menu` with `menu`, `sonner` with `toast`, `table` with `data-table` or `data-list`, `list` with `list-page`, `search-input` and `pagination`, `label` and `form` with `field`, `format` with `lib-format`.
4. Load the three fonts as the installation page shows, and remove the old colour variables from `globals.css`.
5. Rebuild the sidebar, top bar, search and mobile navigation with `app-shell`, `command` and `menu`.
6. Use `lucide-react` for icons. Remove Font Awesome; keep `react-icons` only for brand logos.
7. Replace browser `confirm()` and `alert()` calls with `use-confirm` and `toast`.
8. Make `npm run check:design` scan all of `src` with a list of files not converted yet. The list may only get shorter. Run the check in CI.

### Rules

- Read `DESIGN.md` first.
- The registry overwrites files with the same name. Commit before adding, and read each diff.
- Do not redesign page content here. Pages must keep working.

### Done when

- [ ] Every file in `src/components/ui` is from the registry or is an exception listed in `DESIGN.md`.
- [ ] Font Awesome is gone from `package.json`.
- [ ] The shell works in light and dark, at 375px and by keyboard.
- [ ] Tests and build pass.
- [ ] Checked by a person (agents leave this unticked): Open the dashboard on desktop and phone width, in light and dark.

<a id="task-10"></a>

## TASK-10: Redesign the learner screens

Dashboard, problems, workspace, contests, AI tools, community and notes.

**Start after:** TASK-09

### Do

1. Dashboard, analytics, leaderboard, tracks, roadmaps, companies, revision and weakness.
2. Problem list, problem workspace, compiler, sandbox, challenges, contests and generate.
3. AI tools, AI mentor and interview, using `chat`, `thinking`, `sources`, `follow-ups` and `reply-actions`.
4. Community, discuss, forum, Q&A, notes and bookmarks.
5. Start from the closest block: `workspace-home`, `assistant`, `note-editor`, `medicine-list` (list with search and edit).

### Rules

- Change how screens look, not what they do. Keep data loading, permissions and keyboard shortcuts.
- The code editor, web preview and resizable panels are allowed exceptions. Style their frame with our tokens.

### Done when

- [ ] Every screen has loading, empty and error states.
- [ ] No file in these features is left on the unconverted list.
- [ ] Before and after screenshots are in the PR, in light, dark and at 375px.
- [ ] Checked by a person (agents leave this unticked): Solve a problem on a laptop and read one on a phone.

<a id="task-11"></a>

## TASK-11: Redesign courses, billing, sign-in and settings

Course pages, player, checkout, sign-in, onboarding, profile and settings.

**Start after:** TASK-09

### Do

1. Course catalogue, course page, lesson player, quiz, notes, wishlist, certificates and bundles.
2. Pricing, checkout, invoices and subscription screens.
3. Sign-in, register, forgot and reset password from the `sign-in` block; onboarding from `welcome-setup`; settings from `settings`; then profile.

### Rules

- Do not change prices, payment calls or the data sent to Razorpay.
- Show the final amount before the pay button, and say what each error means.
- If TASK-06 is still open, change only the look of sign-in, not its logic.

### Done when

- [ ] A Razorpay test payment works from start to end.
- [ ] Every form shows its errors beside the field and works by keyboard.
- [ ] Before and after screenshots are in the PR, in light, dark and at 375px.
- [ ] Checked by a person (agents leave this unticked): Register, finish onboarding, buy a test course and change a setting.

<a id="task-12"></a>

## TASK-12: Redesign the admin console

All admin pages with the Operations profile: dense tables, filters and side sheets.

**Start after:** TASK-09

### Do

1. Build all pages under `src/app/admin` from `list-page`, `data-table`, `filter-bar`, `pagination`, `sheet`, `form-page` and `report-page`.
2. Overview and analytics from `operations-home` and `sales-dashboard`; orders and billing from `sales-report`.
3. Ask with `use-confirm` before delete, refund, ban and role changes. Name the person or item in the question.
4. Filters, sorting and page number live in the URL.

### Rules

- Every admin page and route keeps its admin check.
- Long lists are paged on the server.
- The rich text editor stays as an exception.

### Done when

- [ ] Every admin page works with no data, one row and many rows.
- [ ] Each destructive action asks first.
- [ ] Before and after screenshots are in the PR.
- [ ] Checked by a person (agents leave this unticked): Search users, edit a question, and cancel out of a delete.

<a id="task-13"></a>

## TASK-13: Redesign the public pages

Landing, courses, blog, careers, docs, help, legal and status pages.

**Start after:** TASK-09

### Do

1. Landing, pricing teaser, about, contact, join, beta, blog, careers, changelog, help, docs, API docs, status, legal and design guidelines.
2. Delete `src/components/reactbits`, `reactbits-kit` and animation packages that nothing uses any more (`gsap`, `@gsap/react`, `lenis`, `ogl`, and `motion` or `framer-motion` if free).
3. Share images (`opengraph-image`) use the same colours and wordmark.

### Rules

- Before starting, ask whether the open marketing redesign branch is merged or dropped. Do not build over unmerged work.
- Keep URLs, page titles, descriptions, structured data and sitemap entries. Search ranking depends on them.
- Do not invent user counts, reviews or company logos.

### Done when

- [ ] No gradients, glow or glass remain.
- [ ] Lighthouse on the landing page is no worse than before in all four scores.
- [ ] Structured data still passes its tests.
- [ ] Checked by a person (agents leave this unticked): Open the landing page on a phone and click every menu link.

<a id="task-14"></a>

## TASK-14: Finish the architecture and run the final check

Old shims removed, module rules enforced, and the whole product tested in Docker.

**Start after:** TASK-08, TASK-10, TASK-11, TASK-12, TASK-13

### Do

1. Move what is left in `src/services` and `src/lib` into its module or `src/core`. Update imports and delete every "Compatibility shim" file.
2. Extend the import rule in `eslint.config.mjs` so routes and components cannot import the database, and modules use each other only through their public entry.
3. Give API routes one shared way to check the session, validate input with Zod and return errors.
4. Remove unused packages, files and environment variables.
5. Empty the unconverted list in `check:design`.
6. Make Playwright required in CI, running against the Docker image: sign-up, solve a problem, buy a course, admin edit.
7. Update `README.md`, `AGENTS.md` and `DESIGN.md` to match the finished project.

### Rules

- No new features and no visual changes.
- Keep each move in its own commit so it can be reviewed.

### Done when

- [ ] `git grep -l 'Compatibility shim'` finds nothing.
- [ ] CI is green with Playwright required.
- [ ] A new developer can go from clone to running app with the README alone.
- [ ] Checked by a person (agents leave this unticked): Use the whole app once as a student and once as an admin.
