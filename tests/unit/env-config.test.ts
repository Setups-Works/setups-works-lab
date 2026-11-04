import { getServerEnv, resetEnvCache } from "@/config/env";
import { GET as liveHealth } from "@/app/api/health/live/route";

describe("env config", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    resetEnvCache();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
    resetEnvCache();
  });

  it("parses default environment cleanly without required optional secrets", () => {
    const env = getServerEnv();
    expect(env.EXECUTION_PROVIDER).toBe("paiza");
    expect(env.SMTP_PORT).toBe(465);
    expect(env.GROQ_MODEL).toBe("openai/gpt-oss-120b");
  });

  it("coerces numeric SMTP_PORT from string", () => {
    process.env.SMTP_PORT = "587";
    const env = getServerEnv();
    expect(env.SMTP_PORT).toBe(587);
  });
});

describe("GET /api/health/live", () => {
  it("returns 200 ok with version and timestamp", async () => {
    const res = liveHealth();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; version: string; timestamp: string };
    expect(body.status).toBe("ok");
    expect(body.version).toBe("3.4.0");
    expect(typeof body.timestamp).toBe("string");
  });
});
