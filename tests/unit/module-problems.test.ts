import * as problemsClient from "@/modules/problems/client";
import * as problemsServer from "@/modules/problems";
import * as legacyQuestionSchema from "@/schemas/question";
import * as legacyChallengeSchema from "@/schemas/challenge";
import * as legacyContestSchema from "@/schemas/contest";
import * as legacyQuestions from "@/services/questions";
import * as legacySubmissions from "@/services/submissions";
import * as legacyNotes from "@/services/notes-store";
import * as legacyBookmarks from "@/services/bookmarks-store";
import * as legacyChallenges from "@/services/challenges";
import * as legacyCompanies from "@/services/companies";
import * as legacyRoadmaps from "@/services/roadmaps";

describe("Step 4.3 problems module & compatibility shims", () => {
  it("keeps client barrel strictly limited to schemas without DB services", () => {
    const clientKeys = Object.keys(problemsClient);
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyQuestionSchema)),
    );
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyChallengeSchema)),
    );
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyContestSchema)),
    );
    expect(clientKeys).not.toContain("getSubmittableQuestion");
    expect(clientKeys).not.toContain("createDsaSubmission");
    expect(clientKeys).not.toContain("listUserSubmissions");
    expect(clientKeys).not.toContain("getSubmittableChallenge");
  });

  it("re-exports canonical schemas and services matching legacy shims", () => {
    for (const mod of [
      legacyQuestionSchema,
      legacyChallengeSchema,
      legacyContestSchema,
      legacyQuestions,
      legacySubmissions,
      legacyNotes,
      legacyBookmarks,
      legacyChallenges,
      legacyCompanies,
      legacyRoadmaps,
    ]) {
      for (const key of Object.keys(mod)) {
        expect((mod as Record<string, unknown>)[key]).toBe(
          (problemsServer as Record<string, unknown>)[key],
        );
      }
    }
  });
});
