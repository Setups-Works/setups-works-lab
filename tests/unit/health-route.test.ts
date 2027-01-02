/** @jest-environment node */
import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  it("answers 200 and shows nothing but the status", async () => {
    const res = GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ status: "ok" });
  });
});
