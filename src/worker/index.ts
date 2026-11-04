/**
 * Dedicated background worker entrypoint for Docker deployments.
 *
 * Replaces Vercel Cron for scheduled LMS drip emails and provides a clean
 * process boundary for async background jobs without requiring separate
 * microservices.
 */

import { lmsEnabled } from "@/lib/lms/flag";
import { runDripJobThrottled } from "@/services/lms-emails";

const DRIP_INTERVAL_MS = 60 * 60 * 1000; // 1 hour (idempotent + throttled)

let running = true;
let timer: ReturnType<typeof setInterval> | null = null;

async function tickDripEmails() {
  if (!running || !lmsEnabled()) return;
  try {
    const result = await runDripJobThrottled();
    console.info("[worker] lms-drip", JSON.stringify(result));
  } catch (err) {
    console.error("[worker] lms-drip failed:", err);
  }
}

function shutdown(signal: string) {
  console.info(`[worker] Received ${signal}, shutting down gracefully...`);
  running = false;
  if (timer) clearInterval(timer);
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

console.info("[worker] Setups Works Lab background worker started");
void tickDripEmails();
timer = setInterval(() => {
  void tickDripEmails();
}, DRIP_INTERVAL_MS);
