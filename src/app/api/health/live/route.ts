import { NextResponse } from "next/server";
import { APP_VERSION } from "@/lib/constants";

export const dynamic = "force-dynamic";

/**
 * Fast liveness probe for Docker HEALTHCHECK and load balancers.
 * Performs no external I/O so it responds even during upstream degradation.
 */
export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      version: APP_VERSION,
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    },
  );
}
