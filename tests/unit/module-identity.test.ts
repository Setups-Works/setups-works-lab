jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((body: unknown, init?: { status?: number }) => ({ body, status: init?.status ?? 200 })),
  },
}));

jest.mock("@/lib/supabase/server", () => ({
  createClient: jest.fn(),
}));

jest.mock("@/core/db", () => ({
  supabaseAdmin: jest.fn(),
  supabaseEnabled: jest.fn(() => false),
  toUuidOrNull: jest.fn(() => null),
}));

jest.mock("@/modules/billing", () => ({
  getRazorpay: jest.fn(),
  paymentsEnabled: jest.fn(() => false),
}));

import fs from "node:fs";
import path from "node:path";
import * as identityClient from "@/modules/identity/client";
import * as identityServer from "@/modules/identity";
import * as legacyAuthSchema from "@/schemas/auth";
import * as legacyProfileSchema from "@/schemas/profile";
import * as legacySupabaseAuth from "@/lib/supabase-auth";
import * as legacyAuth from "@/lib/auth";
import * as legacyUserProvision from "@/lib/user-provision";
import * as legacySession from "@/lib/session";
import * as legacyApiAuth from "@/lib/api-auth";
import * as legacyWebauthn from "@/lib/webauthn";
import * as legacyVerifyGoogle from "@/lib/verify-google";
import * as legacyAccount from "@/services/account";
import * as legacyUserStore from "@/services/user-store";

describe("Step 4.6 Identity module & compatibility shims", () => {
  it("keeps client barrel strictly limited to pure Zod schemas", () => {
    const clientKeys = Object.keys(identityClient);
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyAuthSchema)),
    );
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyProfileSchema)),
    );
    expect(clientKeys).not.toContain("auth");
    expect(clientKeys).not.toContain("requireUser");
    expect(clientKeys).not.toContain("requireAdmin");
    expect(clientKeys).not.toContain("getSession");
    expect(clientKeys).not.toContain("ensureProfile");
    expect(clientKeys).not.toContain("deleteUserAccount");
  });

  it("re-exports canonical server helpers and services matching all legacy shims", () => {
    for (const mod of [
      legacyAuthSchema,
      legacyProfileSchema,
      legacySupabaseAuth,
      legacyAuth,
      legacyUserProvision,
      legacySession,
      legacyApiAuth,
      legacyWebauthn,
      legacyVerifyGoogle,
      legacyAccount,
      legacyUserStore,
    ]) {
      for (const key of Object.keys(mod)) {
        expect((mod as Record<string, unknown>)[key]).toBe(
          (identityServer as Record<string, unknown>)[key],
        );
      }
    }
  });

  it("preserves Next.js 'use client' and 'use server' directives on shims", () => {
    const root = process.cwd();
    const authClientShim = fs.readFileSync(
      path.join(root, "src/lib/auth-client.tsx"),
      "utf8",
    );
    const passkeyClientShim = fs.readFileSync(
      path.join(root, "src/lib/passkey-client.ts"),
      "utf8",
    );
    const authActionsShim = fs.readFileSync(
      path.join(root, "src/lib/auth-actions.ts"),
      "utf8",
    );
    expect(authClientShim.startsWith('"use client";')).toBe(true);
    expect(passkeyClientShim.startsWith('"use client";')).toBe(true);
    expect(authActionsShim.startsWith('"use server";')).toBe(true);
  });
});
