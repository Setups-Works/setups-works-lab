# Guide for coding agents

Setups Works Lab is a coding practice and course platform: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4.

We are moving it to Docker, PostgreSQL and Better Auth, and rebuilding every screen with [Setups Works UI](https://ui.setups.works/). The plan is in [docs/TASKS.md](docs/TASKS.md). The look is in [DESIGN.md](DESIGN.md).

## When you are given a task name

A message such as `TASK-03` or `TASK-03: Move problems…` means: do that whole task.

1. Read the task in `docs/TASKS.md`. Read `DESIGN.md` too if it touches any screen.
2. Check that the tasks under **Start after** are merged into `main`. If one is not, stop and say which.
3. Start from the latest `main` on a new branch: `task-03-short-name`.
4. Look at the code before you change it. The task names files, but the code is the truth. If they disagree, say so in the PR.
5. Do every item under **Do** and follow every item under **Rules**. Commit in small steps.
6. Run the checks below and fix what fails.
7. Go through **Done when** one by one. Try each in the running app where you can.
8. Push the branch and open one pull request to `main`, titled with the full task name. Then give the PR link.

Do not merge your own PR, push to `main` or start the next task.

**Work through the task without asking about small choices.** Stop and ask only when you need a secret or an account, when a step would delete or change real data, or when the task contradicts the code in a way that changes the result.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run check:design
npm run build
```

Once TASK-01 is merged, also run `docker compose up --build` and open the pages you changed.

Report results as they are. If a check fails or you could not run something, write that in the PR. Never skip or weaken a test to make it pass.

## The pull request

- What changed, in a few lines.
- The **Done when** list, with each item ticked or explained.
- Screenshots for visual work: before and after, light and dark, and at 375px.
- New environment variables, migrations and manual steps.
- What you could not check.

## Where we are going

| Part | Now | Target |
|---|---|---|
| Database | Supabase client | PostgreSQL with Drizzle |
| Sign-in | Supabase Auth | Better Auth |
| Files | Supabase Storage | Docker volume behind `src/lib/storage.ts` |
| Cache and limits | Upstash | Redis |
| Hosting | Vercel | Docker Compose |
| Components | Mixed | Setups Works UI only |

Do not add new Supabase, Upstash or Vercel code. Until a part is moved, leave its old code working.

## Structure

```
src/app/          Pages and API routes. Thin: check access, validate, call a module, respond.
src/features/     Screens and their client components.
src/components/   ui/ holds Setups Works UI. layout/ and shared/ hold our own parts.
src/modules/      Business logic by domain:
                  identity, billing, lms, problems, execution, ai, community, admin
src/core/         Shared services: db, auth, cache, rate-limit, storage, events, observability
```

Inside a module, `index.ts` is the server entry and `client.ts` is safe for the browser. `services/` holds logic and queries, `server/` holds server-only helpers, `shared/` holds pure functions and `schemas/` holds Zod schemas.

- Import a module through `@/modules/<name>` or `@/modules/<name>/client`, never its inner files.
- Client components import only from `client.ts`.
- Database queries live in `services/`, not in routes, pages or components.
- Modules must not import each other in a circle. For side effects, use the events in `src/core/events`.
- Files marked "Compatibility shim" only re-export. Put new code in the module and import from there.

## Moving a query from Supabase to Drizzle

These behave differently, and the types will not always warn you:

- **Errors.** Supabase returns `{ data, error }`. Drizzle throws. Code that ignored `error` will now fail, so decide what should happen in each case.
- **Dates.** Supabase gives ISO text such as `2027-01-02T04:00:00+00:00`. Drizzle gives a `Date` or Postgres's own text format. API responses must keep sending ISO text.
- **Numbers.** Supabase gives `numeric` and `bigint` as numbers. The Postgres driver gives text. `"5" + 1` is `"51"`, so convert on purpose.
- **Names.** Columns are `snake_case`. Keep returned field names exactly as they were.
- **Missing rows.** `.maybeSingle()` gives `null`. Drizzle gives an empty array, so `rows[0]` may be `undefined`.
- **Row limit.** Supabase stops at 1,000 rows by default. Drizzle does not. Add a limit or paging to lists.
- **Joined data.** `select("*, courses(*)")` nests the result. Rebuild the same shape.
- **Counters.** Change them in one SQL statement or a transaction, never by reading, adding and writing back.

Always use Drizzle's query builder or `sql` with parameters. Never build SQL by joining strings.

## Security

- Every private route checks the session on the server. Every admin route checks the admin role on the server. Hiding a button is not a check.
- When you load something by id, also check that it belongs to the person asking.
- Validate all input with Zod.
- Never commit secrets, `.env` files, database dumps or real user data. This repository is public.
- Never log passwords, tokens, or payment details.
- Keep Razorpay signature checks. Use test keys only.
- Never connect to production or run a migration on it. The repository owner does that.

## Code

- Match the code around you. TypeScript stays strict: no `any` and no `@ts-ignore` to silence an error.
- Keep API paths and response shapes the same unless the task says otherwise.
- Add a test for each behaviour you change, and for each bug you fix.
- Add a package only when it is needed, and say why in the PR. Remove the ones you replace.
- Read a library's current documentation before using it. Do not rely on memory.
