/**
 * Core database primitives.
 * Re-exports existing Supabase clients and ID helpers so modules depend on
 * `@/core/db` rather than scattered `@/lib/supabase/*` paths.
 */
export { supabaseAdmin, supabaseEnabled } from "@/lib/supabase/admin";
export { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
export { toUuidOrNull } from "@/lib/data-backend";
