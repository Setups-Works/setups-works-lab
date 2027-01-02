import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    name: text("name").notNull(),
    username: text("username").notNull().unique(),
    email: text("email").notNull().unique(),
    password: text("password"),
    image: text("image"),
    cover_image: text("cover_image"),
    role: text("role").notNull().default("user"),
    providers: text("providers").array().notNull().default(sql`'{}'`),
    banned: boolean("banned").notNull().default(false),
    email_opt_out: boolean("email_opt_out").notNull().default(false),
    bio: text("bio"),
    location: text("location"),
    website: text("website"),
    github_url: text("github_url"),
    linkedin_url: text("linkedin_url"),
    stats: jsonb("stats").notNull().default(sql`'{}'::jsonb`),
    preferences: jsonb("preferences").notNull().default(sql`'{}'::jsonb`),
    onboarding: jsonb("onboarding").notNull().default(sql`'{}'::jsonb`),
    plan: text("plan").notNull().default("free"),
    plan_expires_at: timestamp("plan_expires_at", { withTimezone: true }),
    trial_ends_at: timestamp("trial_ends_at", { withTimezone: true }),
    billing_cycle: text("billing_cycle"),
    razorpay_subscription_id: text("razorpay_subscription_id"),
    subscription_status: text("subscription_status"),
    cancel_at_period_end: boolean("cancel_at_period_end").notNull().default(false),
    billing: jsonb("billing"),
    beta_user: boolean("beta_user").notNull().default(false),
    campaign: text("campaign"),
    password_reset_token: text("password_reset_token"),
    password_reset_expiry: timestamp("password_reset_expiry", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("users_razorpay_sub_idx").on(table.razorpay_subscription_id),
    index("users_email_opt_out_idx").on(table.email_opt_out),
    index("users_campaign_idx").on(table.campaign).where(sql`${table.campaign} is not null`),
    check("users_role_check", sql`${table.role} in ('user','admin')`),
    check("users_plan_check", sql`${table.plan} in ('free','go','plus')`),
    check("users_billing_cycle_check", sql`${table.billing_cycle} in ('monthly','yearly')`),
    check(
      "users_subscription_status_check",
      sql`${table.subscription_status} in ('active','pending','halted','cancelled','completed')`,
    ),
  ],
);

export const follows = pgTable(
  "follows",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    follower_id: uuid("follower_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    following_id: uuid("following_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("follows_follower_id_following_id_key").on(table.follower_id, table.following_id)],
);

export const webauthnCredentials = pgTable(
  "webauthn_credentials",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    credential_id: text("credential_id").notNull().unique(),
    public_key: text("public_key").notNull(),
    counter: bigint("counter", { mode: "number" }).notNull().default(0),
    transports: text("transports").array(),
    name: text("name"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    last_used_at: timestamp("last_used_at", { withTimezone: true }),
  },
  (table) => [index("webauthn_credentials_user_idx").on(table.user_id)],
);
