/**
 * Client- and edge-safe identity module barrel.
 * Contains ONLY pure Zod schemas and inferred types — no DB, auth secrets,
 * next/server, or server-action imports.
 *
 * Client React hooks/providers live in "@/modules/identity/client/auth-client"
 * and "@/modules/identity/client/passkey-client" (with compatibility shims at
 * "@/lib/auth-client" and "@/lib/passkey-client").
 */
export * from "./schemas/auth";
export * from "./schemas/profile";
