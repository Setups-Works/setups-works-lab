import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const courses = pgTable(
  "courses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    description: text("description").notNull().default(""),
    thumbnail_url: text("thumbnail_url"),
    promo_video: jsonb("promo_video"),
    level: text("level"),
    language: text("language").notNull().default("en"),
    category: text("category"),
    tags: text("tags").array().notNull().default(sql`'{}'`),
    price_inr: integer("price_inr").notNull().default(0),
    compare_at_inr: integer("compare_at_inr"),
    is_free: boolean("is_free").notNull().default(false),
    status: text("status").notNull().default("draft"),
    published_at: timestamp("published_at", { withTimezone: true }),
    instructor_name: text("instructor_name"),
    instructor_bio: text("instructor_bio"),
    instructor_image: text("instructor_image"),
    outcomes: text("outcomes").array().notNull().default(sql`'{}'`),
    requirements: text("requirements").array().notNull().default(sql`'{}'`),
    seo_title: text("seo_title"),
    seo_description: text("seo_description"),
    seo_keywords: text("seo_keywords"),
    stats: jsonb("stats").notNull().default(sql`'{}'::jsonb`),
    included_in_plans: text("included_in_plans").array().notNull().default(sql`'{}'`),
    created_by: text("created_by"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("courses_status_published_idx").on(table.status, table.published_at.desc()),
    index("courses_category_idx").on(table.category),
    check("courses_price_inr_check", sql`${table.price_inr} >= 0`),
    check(
      "courses_compare_at_inr_check",
      sql`${table.compare_at_inr} is null or ${table.compare_at_inr} >= 0`,
    ),
    check("courses_status_check", sql`${table.status} in ('draft', 'published', 'archived')`),
  ],
);

export const courseSections = pgTable(
  "course_sections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    course_id: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    position: integer("position").notNull().default(0),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("course_sections_course_idx").on(table.course_id, table.position)],
);

export const courseLessons = pgTable(
  "course_lessons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    course_id: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    section_id: uuid("section_id")
      .notNull()
      .references(() => courseSections.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    position: integer("position").notNull().default(0),
    kind: text("kind").notNull().default("video"),
    video: jsonb("video"),
    duration_s: integer("duration_s").notNull().default(0),
    body_md: text("body_md"),
    is_free_preview: boolean("is_free_preview").notNull().default(false),
    resources: jsonb("resources").notNull().default(sql`'[]'::jsonb`),
    problem_slug: text("problem_slug"),
    drip_days: integer("drip_days"),
    pass_percent: integer("pass_percent").notNull().default(70),
    gate_next: boolean("gate_next").notNull().default(false),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("course_lessons_course_idx").on(table.course_id, table.position),
    index("course_lessons_section_idx").on(table.section_id, table.position),
    check("course_lessons_kind_check", sql`${table.kind} in ('video', 'text', 'quiz', 'problem')`),
    check("course_lessons_duration_s_check", sql`${table.duration_s} >= 0`),
    check(
      "course_lessons_drip_days_check",
      sql`${table.drip_days} is null or ${table.drip_days} >= 0`,
    ),
    check("course_lessons_pass_percent_check", sql`${table.pass_percent} between 1 and 100`),
  ],
);

export const courseBundles = pgTable(
  "course_bundles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    thumbnail_url: text("thumbnail_url"),
    price_inr: integer("price_inr").notNull().default(0),
    status: text("status").notNull().default("draft"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("course_bundles_price_inr_check", sql`${table.price_inr} >= 0`),
    check("course_bundles_status_check", sql`${table.status} in ('draft', 'published', 'archived')`),
  ],
);

export const courseBundleItems = pgTable(
  "course_bundle_items",
  {
    bundle_id: uuid("bundle_id")
      .notNull()
      .references(() => courseBundles.id, { onDelete: "cascade" }),
    course_id: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
  },
  (table) => [
    primaryKey({
      name: "course_bundle_items_bundle_id_course_id_pk",
      columns: [table.bundle_id, table.course_id],
    }),
    index("course_bundle_items_course_idx").on(table.course_id),
  ],
);

export const courseCertificates = pgTable(
  "course_certificates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").notNull().unique(),
    user_id: text("user_id").notNull(),
    course_id: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "restrict" }),
    learner_name: text("learner_name").notNull(),
    course_title: text("course_title").notNull(),
    instructor_name: text("instructor_name"),
    issued_at: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("course_certificates_user_id_course_id_key").on(table.user_id, table.course_id),
    index("course_certificates_user_idx").on(table.user_id, table.issued_at.desc()),
  ],
);

export const courseEnrollments = pgTable(
  "course_enrollments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: text("user_id").notNull(),
    course_id: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    source: text("source").notNull().default("purchase"),
    order_id: uuid("order_id"),
    granted_by: text("granted_by"),
    enrolled_at: timestamp("enrolled_at", { withTimezone: true }).notNull().defaultNow(),
    expires_at: timestamp("expires_at", { withTimezone: true }),
    last_lesson_id: uuid("last_lesson_id").references(() => courseLessons.id, {
      onDelete: "set null",
    }),
    last_accessed_at: timestamp("last_accessed_at", { withTimezone: true }),
    completed_at: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [
    unique("course_enrollments_user_id_course_id_key").on(table.user_id, table.course_id),
    index("course_enrollments_user_idx").on(table.user_id, table.last_accessed_at.desc()),
    index("course_enrollments_course_idx").on(table.course_id),
    check(
      "course_enrollments_source_check",
      sql`${table.source} in ('purchase', 'free', 'grant', 'plan', 'bundle')`,
    ),
  ],
);

export const courseOrders = pgTable(
  "course_orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: text("user_id").notNull(),
    course_id: uuid("course_id").references(() => courses.id, { onDelete: "restrict" }),
    bundle_id: uuid("bundle_id").references(() => courseBundles.id, { onDelete: "restrict" }),
    amount_inr: integer("amount_inr").notNull(),
    currency: text("currency").notNull().default("INR"),
    status: text("status").notNull().default("created"),
    razorpay_order_id: text("razorpay_order_id").unique(),
    razorpay_payment_id: text("razorpay_payment_id").unique(),
    coupon_code: text("coupon_code"),
    discount_inr: integer("discount_inr").notNull().default(0),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    paid_at: timestamp("paid_at", { withTimezone: true }),
    failed_at: timestamp("failed_at", { withTimezone: true }),
    refunded_at: timestamp("refunded_at", { withTimezone: true }),
  },
  (table) => [
    index("course_orders_user_idx").on(table.user_id, table.created_at.desc()),
    index("course_orders_course_idx").on(table.course_id, table.created_at.desc()),
    check("course_orders_amount_inr_check", sql`${table.amount_inr} >= 0`),
    check("course_orders_discount_inr_check", sql`${table.discount_inr} >= 0`),
    check("course_orders_status_check", sql`${table.status} in ('created', 'paid', 'failed', 'refunded')`),
    check(
      "course_orders_target_check",
      sql`(${table.course_id} is not null) <> (${table.bundle_id} is not null)`,
    ),
  ],
);

export const courseReviews = pgTable(
  "course_reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: text("user_id").notNull(),
    course_id: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    body: text("body"),
    status: text("status").notNull().default("visible"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("course_reviews_user_id_course_id_key").on(table.user_id, table.course_id),
    index("course_reviews_course_idx").on(table.course_id, table.status, table.created_at.desc()),
    check("course_reviews_rating_check", sql`${table.rating} between 1 and 5`),
    check("course_reviews_status_check", sql`${table.status} in ('visible', 'hidden')`),
  ],
);

export const courseWishlist = pgTable(
  "course_wishlist",
  {
    user_id: text("user_id").notNull(),
    course_id: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({
      name: "course_wishlist_user_id_course_id_pk",
      columns: [table.user_id, table.course_id],
    }),
  ],
);

export const lessonNotes = pgTable(
  "lesson_notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: text("user_id").notNull(),
    course_id: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    lesson_id: uuid("lesson_id")
      .notNull()
      .references(() => courseLessons.id, { onDelete: "cascade" }),
    at_seconds: integer("at_seconds"),
    body: text("body").notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("lesson_notes_user_lesson_idx").on(table.user_id, table.lesson_id, table.created_at),
    index("lesson_notes_user_course_idx").on(table.user_id, table.course_id),
    check(
      "lesson_notes_at_seconds_check",
      sql`${table.at_seconds} is null or ${table.at_seconds} >= 0`,
    ),
  ],
);

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    user_id: text("user_id").notNull(),
    lesson_id: uuid("lesson_id")
      .notNull()
      .references(() => courseLessons.id, { onDelete: "cascade" }),
    course_id: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("started"),
    seconds_watched: integer("seconds_watched").notNull().default(0),
    xp_awarded: boolean("xp_awarded").notNull().default(false),
    completed_at: timestamp("completed_at", { withTimezone: true }),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({
      name: "lesson_progress_user_id_lesson_id_pk",
      columns: [table.user_id, table.lesson_id],
    }),
    index("lesson_progress_user_course_idx").on(table.user_id, table.course_id),
    check("lesson_progress_status_check", sql`${table.status} in ('started', 'completed')`),
    check("lesson_progress_seconds_watched_check", sql`${table.seconds_watched} >= 0`),
  ],
);

export const lessonQuestions = pgTable(
  "lesson_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    course_id: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    lesson_id: uuid("lesson_id")
      .notNull()
      .references(() => courseLessons.id, { onDelete: "cascade" }),
    user_id: text("user_id").notNull(),
    parent_id: uuid("parent_id").references((): AnyPgColumn => lessonQuestions.id, {
      onDelete: "cascade",
    }),
    body: text("body").notNull(),
    is_staff: boolean("is_staff").notNull().default(false),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("lesson_questions_lesson_idx").on(table.lesson_id, table.created_at)],
);

export const lmsEmailLog = pgTable(
  "lms_email_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").notNull(),
    user_id: text("user_id").notNull(),
    ref_id: text("ref_id").notNull(),
    sent_at: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("lms_email_log_kind_user_id_ref_id_key").on(table.kind, table.user_id, table.ref_id)],
);

export const quizAttempts = pgTable(
  "quiz_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: text("user_id").notNull(),
    lesson_id: uuid("lesson_id")
      .notNull()
      .references(() => courseLessons.id, { onDelete: "cascade" }),
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    percent: integer("percent").notNull(),
    passed: boolean("passed").notNull(),
    answers: jsonb("answers").notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("quiz_attempts_user_lesson_idx").on(
      table.user_id,
      table.lesson_id,
      table.created_at.desc(),
    ),
  ],
);

export const quizQuestions = pgTable(
  "quiz_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    lesson_id: uuid("lesson_id")
      .notNull()
      .references(() => courseLessons.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    prompt: text("prompt").notNull(),
    options: jsonb("options").notNull(),
    correct_index: integer("correct_index").notNull(),
    explanation: text("explanation"),
  },
  (table) => [
    index("quiz_questions_lesson_idx").on(table.lesson_id, table.position),
    check("quiz_questions_correct_index_check", sql`${table.correct_index} >= 0`),
  ],
);

export const referralCodes = pgTable("referral_codes", {
  user_id: text("user_id").primaryKey(),
  code: text("code").notNull().unique(),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const referrals = pgTable(
  "referrals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    referrer_id: text("referrer_id").notNull(),
    referee_id: text("referee_id").notNull().unique(),
    status: text("status").notNull().default("pending"),
    order_id: uuid("order_id"),
    reward_coupon_code: text("reward_coupon_code"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    rewarded_at: timestamp("rewarded_at", { withTimezone: true }),
  },
  (table) => [
    index("referrals_referrer_idx").on(table.referrer_id, table.created_at.desc()),
    check("referrals_status_check", sql`${table.status} in ('pending', 'rewarded')`),
  ],
);
