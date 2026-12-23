import * as communityClient from "@/modules/community/client";
import * as communityServer from "@/modules/community";
import * as legacyCampaigns from "@/lib/campaigns";
import * as legacyNewsletter from "@/lib/newsletter";
import * as legacyDiscussions from "@/services/discussions-store";
import * as legacyBlog from "@/services/blog-store";
import * as legacyFeedback from "@/services/feedback-store";
import * as legacyQa from "@/services/qa-store";

describe("Step 4.1 community module & compatibility shims", () => {
  it("keeps client barrel free of server/crypto exports", () => {
    const clientKeys = Object.keys(communityClient);
    const legacyCampaignKeys = Object.keys(legacyCampaigns);
    expect(clientKeys).toEqual(expect.arrayContaining(legacyCampaignKeys));
    expect(clientKeys).not.toContain("sanitizeNewsletterHtml");
    expect(clientKeys).not.toContain("createDiscussion");
    expect(clientKeys).not.toContain("listFeedback");
  });

  it("re-exports canonical server helpers and services matching legacy shims", () => {
    for (const key of Object.keys(legacyNewsletter) as Array<keyof typeof legacyNewsletter>) {
      expect(legacyNewsletter[key]).toBe(communityServer[key]);
    }
    for (const key of Object.keys(legacyDiscussions) as Array<keyof typeof legacyDiscussions>) {
      expect(legacyDiscussions[key]).toBe(communityServer[key]);
    }
    for (const key of Object.keys(legacyBlog) as Array<keyof typeof legacyBlog>) {
      expect(legacyBlog[key]).toBe(communityServer[key]);
    }
    for (const key of Object.keys(legacyFeedback) as Array<keyof typeof legacyFeedback>) {
      expect(legacyFeedback[key]).toBe(communityServer[key]);
    }
    for (const key of Object.keys(legacyQa) as Array<keyof typeof legacyQa>) {
      expect(legacyQa[key]).toBe(communityServer[key]);
    }
  });
});
