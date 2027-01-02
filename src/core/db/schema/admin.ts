import { sql } from "drizzle-orm";
import { boolean, check, index, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "./identity";

export const bugReports = pgTable(
  "bug_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    reporter_id: uuid("reporter_id").references(() => users.id, { onDelete: "set null" }),
    reporter_name: text("reporter_name").notNull().default(""),
    title: text("title").notNull(),
    area: text("area").notNull().default(""),
    severity: text("severity").notNull().default(""),
    steps: text("steps").notNull().default(""),
    expected: text("expected").notNull().default(""),
    actual: text("actual").notNull().default(""),
    environment: text("environment").notNull().default(""),
    url: text("url"),
    screenshot_url: text("screenshot_url"),
    status: text("status").notNull().default("new"),
    admin_note: text("admin_note"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("bug_reports_status_idx").on(table.status)],
);

export const crawlerHits = pgTable(
  "crawler_hits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    path: text("path").notNull(),
    user_agent: text("user_agent").notNull().default(""),
    ip: text("ip").notNull().default(""),
    crawler: text("crawler").notNull(),
    verified: boolean("verified").notNull().default(false),
    method: text("method").notNull().default("none"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("crawler_hits_created_at_idx").on(table.created_at.desc()),
    index("crawler_hits_crawler_idx").on(table.crawler),
    check("crawler_hits_method_check", sql`${table.method} in ('ip-range','dns','none')`),
  ],
);

export const featureAccess = pgTable("feature_access", {
  id: text("id").primaryKey().default("global"),
  access: jsonb("access").notNull().default(sql`'{}'::jsonb`),
  updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const jobApplications = pgTable(
  "job_applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    role: text("role").notNull(),
    role_title: text("role_title").notNull().default(""),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    location: text("location"),
    linkedin: text("linkedin"),
    github: text("github"),
    portfolio: text("portfolio"),
    experience: text("experience"),
    company: text("company"),
    resume_url: text("resume_url"),
    resume_name: text("resume_name"),
    message: text("message"),
    status: text("status").notNull().default("new"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("job_applications_role_idx").on(table.role),
    check(
      "job_applications_status_check",
      sql`${table.status} in ('new','reviewing','shortlisted','rejected')`,
    ),
  ],
);

export const siteConfig = pgTable("site_config", {
  id: text("id").primaryKey().default("global"),
  config: jsonb("config").notNull().default(sql`'{}'::jsonb`),
  updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
