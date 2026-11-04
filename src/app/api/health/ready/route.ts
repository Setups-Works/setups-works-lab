import { NextResponse } from "next/server";
import { supabaseAdmin, supabaseEnabled } from "@/lib/supabase/admin";
import { redis } from "@/lib/redis";
import { getServerEnv } from "@/config/env";

export const dynamic = "force-dynamic";

type CheckState = "ok" | "error" | "not_configured";

async function checkWithTimeout<T>(fn: () => Promise<T>, ms = 3000): Promise<T> {
  return Promise.race([
    fn(),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Health check timed out")), ms),
    ),
  ]);
}

/**
 * Readiness probe checking core dependencies (Supabase Postgres, Redis, Executor).
 * Returns 200 when required configured dependencies are reachable, 503 otherwise.
 */
export async function GET() {
  const env = getServerEnv();
  const checks: Record<string, { status: CheckState; latencyMs?: number; detail?: string }> = {};

  // 1. Supabase Postgres
  if (!supabaseEnabled()) {
    checks.database = { status: "not_configured" };
  } else {
    const t0 = Date.now();
    try {
      const { error } = await checkWithTimeout(async () =>
        supabaseAdmin().from("site_config").select("id").limit(1),
      );
      checks.database = error
        ? { status: "error", latencyMs: Date.now() - t0, detail: error.message }
        : { status: "ok", latencyMs: Date.now() - t0 };
    } catch (e) {
      checks.database = {
        status: "error",
        latencyMs: Date.now() - t0,
        detail: e instanceof Error ? e.message : "Database unreachable",
      };
    }
  }

  // 2. Redis
  if (!redis) {
    checks.redis = { status: "not_configured" };
  } else {
    const t0 = Date.now();
    try {
      await checkWithTimeout(() => redis!.ping());
      checks.redis = { status: "ok", latencyMs: Date.now() - t0 };
    } catch (e) {
      checks.redis = {
        status: "error",
        latencyMs: Date.now() - t0,
        detail: e instanceof Error ? e.message : "Redis unreachable",
      };
    }
  }

  // 3. Self-hosted Executor (when Piston is configured)
  if (env.EXECUTION_PROVIDER === "piston" && env.PISTON_URL) {
    const t0 = Date.now();
    try {
      const res = await checkWithTimeout(() =>
        fetch(`${env.PISTON_URL.replace(/\/$/, "")}/runtimes`, {
          headers: { Accept: "application/json" },
        }),
      );
      checks.executor = res.ok
        ? { status: "ok", latencyMs: Date.now() - t0 }
        : { status: "error", latencyMs: Date.now() - t0, detail: `HTTP ${res.status}` };
    } catch (e) {
      checks.executor = {
        status: "error",
        latencyMs: Date.now() - t0,
        detail: e instanceof Error ? e.message : "Executor unreachable",
      };
    }
  } else {
    checks.executor = { status: "not_configured", detail: `provider=${env.EXECUTION_PROVIDER}` };
  }

  const dbDown = checks.database.status === "error";
  const httpStatus = dbDown ? 503 : 200;

  return NextResponse.json(
    {
      status: dbDown ? "degraded" : "ready",
      timestamp: new Date().toISOString(),
      checks,
    },
    {
      status: httpStatus,
      headers: { "Cache-Control": "no-store, max-age=0" },
    },
  );
}
