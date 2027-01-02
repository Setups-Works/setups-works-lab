import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./identity";

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    content: text("content").notNull().default(""),
    tags: text("tags").array().notNull().default(sql`'{}'`),
    seo_title: text("seo_title").notNull().default(""),
    seo_description: text("seo_description").notNull().default(""),
    seo_keywords: text("seo_keywords").notNull().default(""),
    cover_data: text("cover_data"),
    cover_mime: text("cover_mime"),
    author_id: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    status: text("status").notNull().default("draft"),
    views: integer("views").notNull().default(0),
    published_at: timestamp("published_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("blog_posts_status_idx").on(table.status),
    check("blog_posts_status_check", sql`${table.status} in ('draft','published')`),
  ],
);

export const discussions = pgTable(
  "discussions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    question_id: uuid("question_id"),
    challenge_id: uuid("challenge_id"),
    author_id: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    content: text("content").notNull(),
    tags: text("tags").array().notNull().default(sql`'{}'`),
    kind: text("kind").notNull().default("discussion"),
    language: text("language"),
    upvotes: jsonb("upvotes").notNull().default(sql`'[]'::jsonb`),
    downvotes: jsonb("downvotes").notNull().default(sql`'[]'::jsonb`),
    replies: jsonb("replies").notNull().default(sql`'[]'::jsonb`),
    is_pinned: boolean("is_pinned").notNull().default(false),
    ai_summary: text("ai_summary"),
    ai_summary_at: timestamp("ai_summary_at", { withTimezone: true }),
    views: integer("views").notNull().default(0),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("discussions_question_idx").on(table.question_id),
    check("discussions_kind_check", sql`${table.kind} in ('discussion','solution','question')`),
  ],
);

export const feedback = pgTable(
  "feedback",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    type: text("type").notNull(),
    title: text("title"),
    description: text("description"),
    email: text("email"),
    user_id: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    status: text("status").notNull().default("new"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("feedback_status_idx").on(table.status),
    check("feedback_type_check", sql`${table.type} in ('feature','bug','issue')`),
    check("feedback_status_check", sql`${table.status} in ('new','read','resolved')`),
  ],
);

export const qaContributors = pgTable("qa_contributors", {
  id: uuid("id").primaryKey().defaultRandom(),
  legacy_mongo_id: text("legacy_mongo_id").unique(),
  user_id: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull().default(""),
  email: text("email").notNull().default(""),
  motivation: text("motivation").notNull().default(""),
  focus_areas: text("focus_areas").array().notNull().default(sql`'{}'`),
  experience: text("experience").notNull().default(""),
  github: text("github"),
  status: text("status").notNull().default("pending"),
  reviewed_at: timestamp("reviewed_at", { withTimezone: true }),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
