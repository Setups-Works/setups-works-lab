jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((body: unknown, init?: { status?: number }) => ({ body, status: init?.status ?? 200 })),
  },
}));

jest.mock("langsmith/traceable", () => ({
  traceable: <T extends (...args: never[]) => unknown>(fn: T) => fn,
}));

jest.mock("groq-sdk", () => ({
  __esModule: true,
  default: class MockGroq {},
}));

import * as aiClient from "@/modules/ai/client";
import * as aiServer from "@/modules/ai";
import * as legacyAiSchema from "@/schemas/ai";
import * as legacyViz from "@/lib/visualization";
import * as legacyGroq from "@/services/ai/groq";
import * as legacyPrompts from "@/services/ai/prompts";
import * as legacyTopicGuard from "@/services/ai/topic-guard";
import * as legacyVisualize from "@/services/ai/visualize";
import * as legacyNewsletter from "@/services/ai/newsletter";
import * as legacyBlogScreenshot from "@/services/ai/blog-from-screenshot";
import * as legacyGenQuestions from "@/services/ai/generate-questions";
import * as legacyCredits from "@/services/ai-credits";
import * as legacyStore from "@/services/ai-store";
import * as legacyGenQuota from "@/services/gen-quota";

describe("Step 4.4 AI module & compatibility shims", () => {
  it("keeps client barrel strictly limited to schemas and pure visualization helpers", () => {
    const clientKeys = Object.keys(aiClient);
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyAiSchema)),
    );
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyViz)),
    );
    expect(clientKeys).not.toContain("getGroqClient");
    expect(clientKeys).not.toContain("complete");
    expect(clientKeys).not.toContain("streamCompletion");
    expect(clientKeys).not.toContain("enforceAiCredit");
    expect(clientKeys).not.toContain("generateQuestions");
  });

  it("re-exports canonical providers and services matching all legacy shims", () => {
    for (const mod of [
      legacyAiSchema,
      legacyViz,
      legacyGroq,
      legacyPrompts,
      legacyTopicGuard,
      legacyVisualize,
      legacyNewsletter,
      legacyBlogScreenshot,
      legacyGenQuestions,
      legacyCredits,
      legacyStore,
    ]) {
      for (const key of Object.keys(mod)) {
        expect((mod as Record<string, unknown>)[key]).toBe(
          (aiServer as Record<string, unknown>)[key],
        );
      }
    }
    expect(legacyGenQuota.currentPeriod).toBe(aiServer.genQuotaCurrentPeriod);
    expect(legacyGenQuota.genAllowance).toBe(aiServer.genAllowance);
    expect(legacyGenQuota.getGenUsage).toBe(aiServer.getGenUsage);
    expect(legacyGenQuota.enforceGenQuota).toBe(aiServer.enforceGenQuota);
  });
});
