/**
 * Admin domain module — public server barrel.
 * Client and Edge middleware code must import from "@/modules/admin/client".
 */
export * from "./client";
export * from "./server/site-config";
export * from "./server/crawler-hits";
export * from "./server/verify-crawler";
export * from "./services/stats";
export * from "./services/insights";
export * from "./services/feature-access";
export * from "./services/status";
export * from "./services/job-applications";
