jest.mock("@/core/observability", () => ({
  getPostHogServer: () => null,
  serverLog: jest.fn(),
  flushLogs: jest.fn(async () => undefined),
}));

import crypto from "node:crypto";
import * as billingClient from "@/modules/billing/client";
import * as billingServer from "@/modules/billing";
import * as legacyPlans from "@/lib/plans";
import * as legacyCouponMath from "@/lib/coupon-math";
import * as legacyLedgerMath from "@/lib/billing-ledger";
import * as legacyRazorpay from "@/lib/razorpay";
import * as legacyCoupons from "@/lib/coupons";
import * as legacyInvoiceHtml from "@/lib/invoice-html";
import * as legacyStore from "@/services/billing-store";
import * as legacyActivate from "@/services/billing-activate";
import * as legacyLedger from "@/services/billing-ledger";

describe("Step 4.2 billing module & compatibility shims", () => {
  const originalKeySecret = process.env.RAZORPAY_KEY_SECRET;
  const originalWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  afterEach(() => {
    if (originalKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = originalKeySecret;
    if (originalWebhookSecret === undefined)
      delete process.env.RAZORPAY_WEBHOOK_SECRET;
    else process.env.RAZORPAY_WEBHOOK_SECRET = originalWebhookSecret;
  });

  it("keeps client barrel strictly free of Razorpay/DB/server exports", () => {
    const clientKeys = Object.keys(billingClient);
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyPlans)),
    );
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyCouponMath)),
    );
    expect(clientKeys).toEqual(
      expect.arrayContaining(Object.keys(legacyLedgerMath)),
    );
    expect(clientKeys).not.toContain("getRazorpay");
    expect(clientKeys).not.toContain("verifyCheckoutSignature");
    expect(clientKeys).not.toContain("verifyWebhookSignature");
    expect(clientKeys).not.toContain("redeemCoupon");
    expect(clientKeys).not.toContain("activateSubscription");
  });

  it("re-exports canonical server helpers and services matching legacy shims", () => {
    for (const mod of [
      legacyRazorpay,
      legacyCoupons,
      legacyInvoiceHtml,
      legacyStore,
      legacyActivate,
      legacyLedger,
    ]) {
      for (const key of Object.keys(mod)) {
        expect((mod as Record<string, unknown>)[key]).toBe(
          (billingServer as Record<string, unknown>)[key],
        );
      }
    }
  });

  it("preserves Razorpay checkout & webhook HMAC-SHA256 signature verification", () => {
    process.env.RAZORPAY_KEY_SECRET = "test_secret_key";
    process.env.RAZORPAY_WEBHOOK_SECRET = "test_webhook_secret";

    const orderPayload = "order_123|pay_456";
    const validOrderSig = crypto
      .createHmac("sha256", "test_secret_key")
      .update(orderPayload)
      .digest("hex");

    expect(
      billingServer.verifyCheckoutSignature({
        orderId: "order_123",
        paymentId: "pay_456",
        signature: validOrderSig,
      }),
    ).toBe(true);

    expect(
      billingServer.verifyCheckoutSignature({
        orderId: "order_123",
        paymentId: "pay_456",
        signature: "0".repeat(validOrderSig.length),
      }),
    ).toBe(false);

    const rawBody = JSON.stringify({ event: "payment.captured" });
    const validWebhookSig = crypto
      .createHmac("sha256", "test_webhook_secret")
      .update(rawBody)
      .digest("hex");

    expect(billingServer.verifyWebhookSignature(rawBody, validWebhookSig)).toBe(
      true,
    );
    expect(billingServer.verifyWebhookSignature(rawBody, null)).toBe(false);
    expect(billingServer.verifyWebhookSignature(rawBody, "invalid")).toBe(
      false,
    );
  });

  it("preserves server-authoritative amountForPlan in paise", () => {
    const goMonthlyPaise = billingServer.amountForPlan("go", "monthly");
    expect(goMonthlyPaise).toBe(billingClient.PLANS.go.price.monthly * 100);
    const plusYearlyPaise = billingServer.amountForPlan("plus", "yearly");
    expect(plusYearlyPaise).toBe(billingClient.PLANS.plus.price.yearly * 100);
  });
});
