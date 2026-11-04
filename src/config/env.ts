import { z } from "zod";

/**
 * Centralized, Zod-validated environment configuration.
 *
 * Uses safe defaults for optional integrations so `next build` and local dev
 * succeed without every external service configured, while keeping all env
 * access typed and in one place.
 */

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  AUTH_SECRET: z.string().optional(),
  NEXTAUTH_URL: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().optional(),
  ADMIN_EMAILS: z.string().default(""),

  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: z.string().default(""),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().default(""),
  SUPABASE_SERVICE_ROLE_KEY: z.string().default(""),
  SUPABASE_DB_URL: z.string().default(""),

  // Redis / Rate limiting
  UPSTASH_REDIS_REST_URL: z.string().default(""),
  UPSTASH_REDIS_REST_TOKEN: z.string().default(""),
  REDIS_URL: z.string().default(""),

  // Code Execution
  EXECUTION_PROVIDER: z.enum(["paiza", "judge0", "piston"]).default("paiza"),
  PAIZA_URL: z.string().default("https://api.paiza.io"),
  PAIZA_API_KEY: z.string().default("guest"),
  JUDGE0_URL: z.string().default("https://judge0-ce.p.rapidapi.com"),
  JUDGE0_API_KEY: z.string().default(""),
  PISTON_URL: z.string().default("https://emkc.org/api/v2/piston"),

  // AI
  GROQ_API_KEY: z.string().default(""),
  GROQ_MODEL: z.string().default("openai/gpt-oss-120b"),
  GROQ_VISION_MODEL: z.string().default("meta-llama/llama-4-scout-17b-16e-instruct"),

  // Mailer
  SMTP_HOST: z.string().default(""),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_USER: z.string().default(""),
  SMTP_PASS: z.string().default(""),
  SMTP_FROM: z.string().default(""),
  FEEDBACK_EMAIL: z.string().default(""),

  // Payments
  RAZORPAY_KEY_ID: z.string().default(""),
  RAZORPAY_KEY_SECRET: z.string().default(""),
  RAZORPAY_WEBHOOK_SECRET: z.string().default(""),

  // Analytics & Observability
  NEXT_PUBLIC_GA_ID: z.string().default(""),
  NEXT_PUBLIC_CLARITY_ID: z.string().default(""),
  GOOGLE_SITE_VERIFICATION: z.string().default(""),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().default(""),
  NEXT_PUBLIC_POSTHOG_HOST: z.string().default("https://us.i.posthog.com"),

  // Security & Cron
  CRAWLER_LOG_KEY: z.string().default(""),
  CRON_SECRET: z.string().default(""),
  ALLOWED_ORIGINS: z.string().default(""),
  RECAPTCHA_SECRET_KEY: z.string().default(""),
});

export type ServerEnv = z.infer<typeof serverSchema>;

let cachedEnv: ServerEnv | null = null;

/** Parse and cache server environment variables. */
export function getServerEnv(): ServerEnv {
  if (!cachedEnv) {
    const parsed = serverSchema.safeParse(process.env);
    if (!parsed.success) {
      const issues = parsed.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; ");
      throw new Error(`Invalid environment configuration: ${issues}`);
    }
    cachedEnv = parsed.data;
  }
  return cachedEnv;
}

/** Reset cached env (for unit tests that mutate process.env). */
export function resetEnvCache(): void {
  cachedEnv = null;
}
