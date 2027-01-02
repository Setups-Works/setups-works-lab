import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./identity";

export const coupons = pgTable(
  "coupons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    code: text("code").notNull().unique(),
    description: text("description").notNull().default(""),
    type: text("type").notNull(),
    value: numeric("value").notNull(),
    active: boolean("active").notNull().default(true),
    expires_at: timestamp("expires_at", { withTimezone: true }),
    max_redemptions: integer("max_redemptions").notNull().default(-1),
    used_count: integer("used_count").notNull().default(0),
    plans: text("plans").array().notNull().default(sql`'{}'`),
    min_amount: numeric("min_amount").notNull().default("0"),
    once_per_user: boolean("once_per_user").notNull().default(false),
    applies_to: text("applies_to").notNull().default("plan"),
    course_ids: uuid("course_ids").array().notNull().default(sql`'{}'`),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("coupons_type_check", sql`${table.type} in ('percent','flat')`),
    check("coupons_applies_to_check", sql`${table.applies_to} in ('plan','course','all')`),
  ],
);

export const couponRedemptions = pgTable(
  "coupon_redemptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    coupon_id: uuid("coupon_id").references(() => coupons.id, { onDelete: "cascade" }),
    code: text("code"),
    user_id: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    discount: numeric("discount"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("coupon_redemptions_coupon_id_user_id_key").on(table.coupon_id, table.user_id)],
);

export const razorpayPlans = pgTable("razorpay_plans", {
  id: text("id").primaryKey(),
  plan_id: text("plan_id").notNull(),
  plan: text("plan"),
  cycle: text("cycle"),
  amount: integer("amount"),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    legacy_mongo_id: text("legacy_mongo_id").unique(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    plan: text("plan").notNull(),
    billing_cycle: text("billing_cycle").notNull(),
    amount: numeric("amount").notNull(),
    currency: text("currency").notNull().default("INR"),
    kind: text("kind").notNull().default("order"),
    razorpay_order_id: text("razorpay_order_id"),
    razorpay_subscription_id: text("razorpay_subscription_id"),
    razorpay_payment_id: text("razorpay_payment_id").unique(),
    razorpay_signature: text("razorpay_signature"),
    coupon_code: text("coupon_code"),
    discount: numeric("discount").notNull().default("0"),
    status: text("status").notNull().default("created"),
    trial_ends_at: timestamp("trial_ends_at", { withTimezone: true }),
    period_start: timestamp("period_start", { withTimezone: true }),
    period_end: timestamp("period_end", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("subscriptions_user_idx").on(table.user_id),
    index("subscriptions_razorpay_sub_idx").on(table.razorpay_subscription_id),
    check("subscriptions_plan_check", sql`${table.plan} in ('go','plus')`),
    check("subscriptions_billing_cycle_check", sql`${table.billing_cycle} in ('monthly','yearly')`),
    check("subscriptions_kind_check", sql`${table.kind} in ('order','subscription')`),
    check(
      "subscriptions_status_check",
      sql`${table.status} in ('created','paid','failed','cancelled')`,
    ),
  ],
);

export const webhookEvents = pgTable("webhook_events", {
  id: text("id").primaryKey(),
  event: text("event"),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
