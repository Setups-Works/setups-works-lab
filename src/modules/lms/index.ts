/**
 * LMS domain module — public server barrel.
 * Client and edge code MUST import from "@/modules/lms/client" instead.
 */
export * from "./client";
export * from "./server/certificate";
export * from "./server/referral";
export * from "./server/guard";
export * from "./server/route";
export * from "./services/analytics";
export * from "./services/bundles";
export * from "./services/catalog";
export * from "./services/certificates";
export * from "./services/courses";
export * from "./services/emails";
export * from "./services/engagement";
export * from "./services/learn";
export * from "./services/orders";
export * from "./services/quiz";
export * from "./services/referrals";
