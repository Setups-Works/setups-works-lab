import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./identity";

export const badges = pgTable(
  "badges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    key: text("key").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    icon: text("icon").notNull().default(""),
    tier: text("tier").notNull(),
    criteria: jsonb("criteria").notNull().default(sql`'{}'::jsonb`),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check("badges_tier_check", sql`${table.tier} in ('bronze','silver','gold')`)],
);

export const bookmarks = pgTable(
  "bookmarks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    question_id: uuid("question_id"),
    challenge_id: uuid("challenge_id"),
    discussion_id: uuid("discussion_id"),
    list: text("list").notNull().default("default"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("bookmarks_user_idx").on(table.user_id)],
);

export const companies = pgTable("companies", {
  id: uuid("id").primaryKey().defaultRandom(),
  legacy_mongo_id: text("legacy_mongo_id").unique(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  logo: text("logo").notNull().default(""),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const contests = pgTable("contests", {
  id: uuid("id").primaryKey().defaultRandom(),
  legacy_mongo_id: text("legacy_mongo_id").unique(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  type: text("type").notNull(),
  starts_at: timestamp("starts_at", { withTimezone: true }),
  duration_minutes: integer("duration_minutes").notNull().default(0),
  questions: jsonb("questions").notNull().default(sql`'[]'::jsonb`),
  participants: jsonb("participants").notNull().default(sql`'[]'::jsonb`),
  is_published: boolean("is_published").notNull().default(false),
  created_by: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const dailyActivity = pgTable(
  "daily_activity",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    submissions: integer("submissions").notNull().default(0),
    accepted: integer("accepted").notNull().default(0),
    xp_earned: integer("xp_earned").notNull().default(0),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("daily_activity_user_id_date_key").on(table.user_id, table.date)],
);

export const frontendChallenges = pgTable("frontend_challenges", {
  id: uuid("id").primaryKey().defaultRandom(),
  legacy_mongo_id: text("legacy_mongo_id").unique(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  difficulty: text("difficulty").notNull(),
  tech: text("tech").notNull(),
  tags: text("tags").array().notNull().default(sql`'{}'`),
  brief: text("brief").notNull().default(""),
  description: text("description").notNull().default(""),
  design_spec: text("design_spec").notNull().default(""),
  starter_files: jsonb("starter_files").notNull().default(sql`'[]'::jsonb`),
  checklist: text("checklist").array().notNull().default(sql`'{}'`),
  is_published: boolean("is_published").notNull().default(false),
  created_by: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  stats: jsonb("stats").notNull().default(sql`'{"attempts":0,"completed":0}'::jsonb`),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const questions = pgTable(
  "questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    difficulty: text("difficulty").notNull(),
    category: text("category").notNull(),
    tags: text("tags").array().notNull().default(sql`'{}'`),
    companies: text("companies").array().notNull().default(sql`'{}'`),
    description: text("description").notNull(),
    examples: jsonb("examples").notNull().default(sql`'[]'::jsonb`),
    constraints: text("constraints").array().notNull().default(sql`'{}'`),
    starter_code: jsonb("starter_code").notNull().default(sql`'{}'::jsonb`),
    test_cases: jsonb("test_cases").notNull().default(sql`'[]'::jsonb`),
    solution: text("solution"),
    editorial: text("editorial"),
    hints: text("hints").array().notNull().default(sql`'{}'`),
    is_published: boolean("is_published").notNull().default(false),
    source: text("source").notNull().default("manual"),
    created_by: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    stats: jsonb("stats").notNull().default(sql`'{"submissions":0,"accepted":0}'::jsonb`),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("questions_category_idx").on(table.category),
    index("questions_tags_idx").using("gin", table.tags),
  ],
);

export const notes = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    question_id: uuid("question_id").references(() => questions.id, { onDelete: "set null" }),
    challenge_id: uuid("challenge_id"),
    title: text("title").notNull().default(""),
    content: text("content").notNull().default(""),
    is_private: boolean("is_private").notNull().default(true),
    tags: text("tags").array().notNull().default(sql`'{}'`),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("notes_user_idx").on(table.user_id)],
);

export const progress = pgTable(
  "progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    track: text("track").notNull(),
    topic_solves: jsonb("topic_solves").notNull().default(sql`'{}'::jsonb`),
    completed_topics: text("completed_topics").array().notNull().default(sql`'{}'`),
    percent: numeric("percent").notNull().default("0"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("progress_user_id_track_key").on(table.user_id, table.track)],
);

export const roadmaps = pgTable("roadmaps", {
  id: uuid("id").primaryKey().defaultRandom(),
  legacy_mongo_id: text("legacy_mongo_id").unique(),
  track: text("track").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  sections: jsonb("sections").notNull().default(sql`'[]'::jsonb`),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const spacedRepetition = pgTable(
  "spaced_repetition",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    question_id: uuid("question_id"),
    interval: integer("interval").notNull().default(0),
    repetitions: integer("repetitions").notNull().default(0),
    ease_factor: numeric("ease_factor").notNull().default("2.5"),
    next_review: timestamp("next_review", { withTimezone: true }),
    last_review: timestamp("last_review", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("spaced_rep_user_next_idx").on(table.user_id, table.next_review)],
);

export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    question_id: uuid("question_id").references(() => questions.id, { onDelete: "set null" }),
    challenge_id: uuid("challenge_id"),
    contest_id: uuid("contest_id"),
    language: text("language"),
    code: text("code"),
    files: jsonb("files"),
    status: text("status").notNull(),
    test_results: jsonb("test_results").notNull().default(sql`'[]'::jsonb`),
    passed_count: integer("passed_count").notNull().default(0),
    total_count: integer("total_count").notNull().default(0),
    runtime_ms: integer("runtime_ms"),
    memory_kb: integer("memory_kb"),
    ai_review: jsonb("ai_review"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("submissions_user_created_idx").on(table.user_id, table.created_at.desc()),
    index("submissions_question_idx").on(table.question_id),
    check("submissions_kind_check", sql`${table.kind} in ('dsa','frontend')`),
  ],
);

export const userBadges = pgTable(
  "user_badges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    badge_id: uuid("badge_id"),
    awarded_at: timestamp("awarded_at", { withTimezone: true }).notNull().defaultNow(),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("user_badges_user_id_badge_id_key").on(table.user_id, table.badge_id)],
);
