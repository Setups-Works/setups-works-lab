jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((body: unknown, init?: { status?: number }) => ({ body, status: init?.status ?? 200 })),
  },
}));

jest.mock("next/cache", () => ({
  unstable_cache: <T extends (...args: never[]) => unknown>(fn: T) => fn,
}));

jest.mock("@/core/auth", () => ({
  auth: jest.fn(async () => null),
}));

jest.mock("@/core/cache", () => ({
  redis: null,
  cache: { get: jest.fn(), set: jest.fn(), del: jest.fn() },
  cached: jest.fn(),
}));

jest.mock("@/core/storage", () => ({
  storageEnabled: jest.fn(() => false),
  uploadPublicFile: jest.fn(),
}));

jest.mock("@/modules/ai", () => ({
  currentPeriod: jest.fn(() => "2026-12"),
  monthlyAllowance: jest.fn(() => 0),
}));

import * as adminClient from "@/modules/admin/client";
import * as adminServer from "@/modules/admin";
import * as legacySiteConfigShared from "@/lib/site-config-shared";
import * as legacyFeatureCatalog from "@/lib/feature-catalog";
import * as legacyCrawlers from "@/lib/crawlers";
import * as legacySiteConfig from "@/lib/site-config";
import * as legacyCrawlerHits from "@/lib/crawler-hits";
import * as legacyVerifyCrawler from "@/lib/verify-crawler";
import * as legacyAdminStats from "@/services/admin-stats";
import * as legacyInsights from "@/services/insights";
import * as legacyFeatureAccess from "@/services/feature-access";
import * as legacyStatus from "@/services/status";
import * as legacyJobApps from "@/services/job-application-store";

describe("Step 4.5 Admin module & compatibility shims", () => {
  it("keeps client/edge barrel strictly free of DB, cache, and auth server exports", () => {
    const clientKeys = Object.keys(adminClient);
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacySiteConfigShared)),
    );
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyFeatureCatalog)),
    );
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyCrawlers)),
    );
    expect(clientKeys).not.toContain("getFeatureAccess");
    expect(clientKeys).not.toContain("getEffectiveConfig");
    expect(clientKeys).not.toContain("getAdminStats");
    expect(clientKeys).not.toContain("getSystemStatus");
  });

  it("re-exports canonical server helpers and services matching all legacy shims", () => {
    for (const mod of [
      legacySiteConfigShared,
      legacyFeatureCatalog,
      legacyCrawlers,
      legacySiteConfig,
      legacyCrawlerHits,
      legacyVerifyCrawler,
      legacyAdminStats,
      legacyInsights,
      legacyFeatureAccess,
      legacyStatus,
      legacyJobApps,
    ]) {
      for (const key of Object.keys(mod)) {
        expect((mod as Record<string, unknown>)[key]).toBe(
          (adminServer as Record<string, unknown>)[key],
        );
      }
    }
  });
});
