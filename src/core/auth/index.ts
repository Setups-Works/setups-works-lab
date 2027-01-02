/**
 * Core authentication & API authorization primitives.
 * Re-exports existing session and route-guard helpers.
 */
export { auth } from "@/lib/auth";
export type { AppSession, AppSessionUser } from "@/lib/auth";
export { getSession } from "@/lib/session";
export { requireUser, requireAdmin } from "@/lib/api-auth";
