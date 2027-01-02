import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Says only that the server is up, for Docker and load balancers. It checks no
 * outside service, so an outage elsewhere never restarts a working container.
 * For the state of those services, see /api/status.
 */
export function GET() {
  return NextResponse.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
}
