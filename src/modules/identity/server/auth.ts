/**
 * Server auth entrypoint. Since the Supabase Auth cutover this just re-exports
 * the Supabase-backed session reader, so every `import { auth } from "./auth"`
 * call site keeps working unchanged. Sign-in / sign-up / OAuth live in
 * `@/lib/auth-actions` and `/auth/callback`. (Was NextAuth.)
 */
export { auth } from "./supabase-auth";
export type { AppSession, AppSessionUser } from "./supabase-auth";
