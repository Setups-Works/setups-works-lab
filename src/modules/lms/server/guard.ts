import { NextResponse } from "next/server";
import { requireAdmin } from "@/core/auth";
import { lmsEnabled } from "../shared/flag";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (v: string) => UUID.test(v);

/** Admin-only gate for LMS admin routes. Hidden (404) while the LMS flag is off. */
export async function requireLmsAdmin() {
  if (!lmsEnabled()) {
    return { session: null, error: NextResponse.json({ error: "Not found" }, { status: 404 }) };
  }
  return requireAdmin();
}

export const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });
