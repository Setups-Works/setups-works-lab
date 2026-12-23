/**
 * Core caching primitives (Upstash Redis with in-memory fallback).
 * Kept free of `next/server` imports so workers, services, and tests can
 * safely depend on `@/core/cache`. For HTTP rate-limiting guards, use
 * `@/core/rate-limit`.
 */
export { redis, cache, cached } from "@/lib/redis";
