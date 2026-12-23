/**
 * Core caching and rate-limiting primitives.
 * Re-exports Upstash Redis (with in-memory fallback) and sliding-window limiters.
 */
export { redis, cache, cached } from "@/lib/redis";
export { rateLimit, enforceRateLimit, getClientIp } from "@/lib/rate-limit";
