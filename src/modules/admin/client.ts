/**
 * Client- and edge-safe admin module barrel.
 * Contains ONLY pure site-config resolvers, feature catalog metadata, and
 * crawler UA regexes — safe for Edge middleware and client components.
 */
export * from "./shared/site-config-shared";
export * from "./shared/feature-catalog";
export * from "./shared/crawlers";
