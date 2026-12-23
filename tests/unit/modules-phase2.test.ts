jest.mock("@/lib/redis", () => ({
  redis: null,
  cache: {
    get: jest.fn(async () => null),
    set: jest.fn(async () => undefined),
    del: jest.fn(async () => undefined),
  },
  cached: jest.fn(async (_k: string, _t: number, fn: () => Promise<unknown>) => fn()),
}));

import * as executionModule from "@/modules/execution";
import * as legacyExecution from "@/services/execution";
import * as legacyExecutionSchemas from "@/schemas/execution";
import * as lmsClient from "@/modules/lms/client";
import * as legacyLmsFlag from "@/lib/lms/flag";
import * as legacyLmsFormat from "@/lib/lms/format";
import * as legacyLmsAccess from "@/lib/lms/access";
import * as legacyLmsVideo from "@/lib/lms/video";
import * as legacyCourseSchema from "@/schemas/course";

describe("Phase 2 vertical modules & compatibility shims", () => {
  describe("execution module", () => {
    it("exports canonical functions matching legacy service shims", () => {
      expect(legacyExecution.getExecutionProvider).toBe(
        executionModule.getExecutionProvider,
      );
      expect(legacyExecution.runTestSuite).toBe(executionModule.runTestSuite);
      expect(legacyExecution.suiteToSubmissionStatus).toBe(
        executionModule.suiteToSubmissionStatus,
      );
      expect(legacyExecution.outputsMatch).toBe(executionModule.outputsMatch);
      expect(legacyExecution.normalizeOutput).toBe(
        executionModule.normalizeOutput,
      );
    });

    it("exports canonical Zod schemas matching legacy schema shim", () => {
      expect(legacyExecutionSchemas.runRequestSchema).toBe(
        executionModule.runRequestSchema,
      );
      expect(legacyExecutionSchemas.submitRequestSchema).toBe(
        executionModule.submitRequestSchema,
      );
      expect(legacyExecutionSchemas.compilerRequestSchema).toBe(
        executionModule.compilerRequestSchema,
      );
    });

    it("normalizes and compares execution outputs identically", () => {
      expect(executionModule.normalizeOutput("hello\r\nworld  \n")).toBe(
        "hello\nworld",
      );
      expect(executionModule.outputsMatch("42\n", "42")).toBe(true);
      expect(executionModule.outputsMatch("41", "42")).toBe(false);
    });
  });

  describe("lms module client-safe boundary", () => {
    it("exports client-safe helpers matching legacy lib shims", () => {
      expect(legacyLmsFlag.lmsEnabled).toBe(lmsClient.lmsEnabled);
      expect(legacyLmsFormat.publicName).toBe(lmsClient.publicName);
      expect(legacyLmsAccess.canAccessLesson).toBe(lmsClient.canAccessLesson);
      expect(legacyLmsVideo.parseVideoLink).toBe(lmsClient.parseVideoLink);
      expect(legacyCourseSchema.coursePatchSchema).toBe(
        lmsClient.coursePatchSchema,
      );
    });

    it("does not expose server-only functions from @/modules/lms/client", () => {
      const clientExports = Object.keys(lmsClient);
      expect(clientExports).not.toContain("issueCertificate");
      expect(clientExports).not.toContain("createCourse");
      expect(clientExports).not.toContain("requireLmsAdmin");
      expect(clientExports).not.toContain("createCourseOrder");
    });
  });
});
