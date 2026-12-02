import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getUserPlan } from "@/services/user-store";
import { PublicHeader } from "@/components/layout/public-header";
import { PricingCards } from "@/features/subscription/pricing-cards";
import { getFeatureAccess } from "@/services/feature-access";
import { buildPricingFeatures } from "@/lib/feature-catalog";
import { Clock, RefreshCw, HeadphonesIcon, Sparkles } from "@/components/icons";
import { PageAura, Eyebrow, ArrowIcon } from "@/components/shared/reactbits-kit";
import { SiteFooter } from "@/components/layout/site-footer";
import { JsonLd } from "@/components/json-ld";
import { BRAND_KEYWORDS, mergeKeywords, pricingGraph } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Pricing — Setups Works Lab",
  description:
    "Simple, transparent pricing for AI coding interview prep. Start free, then upgrade to Go or Plus with a 7-day free trial — unlimited problems, AI mentor, mock interviews and more.",
  keywords: mergeKeywords(BRAND_KEYWORDS, [
    "coding interview prep pricing", "LeetCode premium alternative", "AI coding mentor subscription",
    "free coding practice platform", "interview prep plans", "DSA practice subscription",
  ]),
  alternates: { canonical: "/pricing" },
};
export const dynamic = "force-dynamic";

const paymentsEnabled = !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
export default async function PricingPage() {
  const session = await auth();
  const signedIn = !!session?.user;

  let currentPlan = "free";
  if (session?.user?.id) {
    currentPlan = await getUserPlan(session.user.id);
  }

  const featuresByPlan = buildPricingFeatures(await getFeatureAccess());

  return (
    <div className="relative min-h-svh overflow-x-clip bg-[var(--mk-surface)]">
      <JsonLd data={pricingGraph()} />
      <PageAura height={520} />
      <PublicHeader signedIn={signedIn} />

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-12 sm:px-6">
        {/* header */}
        <div className="mb-12 text-center">
          <Eyebrow>Simple, transparent pricing</Eyebrow>
          <h1 className="mx-auto mt-5 max-w-[860px] text-balance text-[clamp(38px,5vw,64px)]">
            Start free, <span className="mk-grad-text">level up fast</span>
          </h1>
          <p className="mk-lead mx-auto mt-5 max-w-[560px]">
            Every plan includes a 7-day free trial on paid tiers. No credit card required to start.
          </p>
          {signedIn && (
            <Link href="/settings#billing" className="mk-link mt-5 inline-block">
              → Manage billing &amp; invoices
            </Link>
          )}
        </div>

        {/* Beta banner — shown only when payments are not yet live */}
        {!paymentsEnabled && (
          <div className="mk-card mb-8 p-6 text-center">
            <div className="mb-2 flex items-center justify-center gap-2 text-sm font-semibold text-[var(--mk-ink)]">
              <Sparkles className="size-4" />
              Paid plans launching soon
            </div>
            <p className="text-sm text-muted-foreground">
              Online payments aren&apos;t live yet — but the first{" "}
              <strong className="text-foreground">50 beta users</strong> get the{" "}
              <strong className="text-foreground">Go Plan free for 30 days</strong>, no card needed.
            </p>
            <Link
              href="/beta/join"
              className="mk-btn mk-btn-sun mt-4 !px-5 !py-3 !text-[15px]"
            >
              <ArrowIcon className="size-4" />Claim your free beta spot
            </Link>
          </div>
        )}

        <PricingCards currentPlan={currentPlan} featuresByPlan={featuresByPlan} paymentsEnabled={paymentsEnabled} />

        {/* trust badges */}
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <Clock className="size-4 text-[#FFAA00]" />
            {paymentsEnabled ? "Secure payments via Razorpay" : "Online payments coming soon"}
          </span>
          <span className="flex items-center gap-2">
            <RefreshCw className="size-4 text-[#FFAA00]" /> Cancel anytime, no questions asked
          </span>
          <span className="flex items-center gap-2">
            <HeadphonesIcon className="size-4 text-[#FFAA00]" /> Priority support on Plus
          </span>
        </div>

        {/* FAQ */}
        <div className="mt-14 mx-auto max-w-2xl">
          <h2 className="mk-h2 mb-8 !text-[clamp(26px,3vw,36px)]">Frequently asked questions</h2>
          <div className="space-y-3">
            {[
              { q: "Do I need a credit card for the free trial?", a: "No. Your 7-day free trial starts without any payment. You'll only be charged if you subscribe after the trial." },
              { q: "Can I switch plans?", a: "Yes. You can upgrade or downgrade at any time from Settings → Billing. Upgrades take effect immediately." },
              { q: "What happens when my trial ends?", a: "You'll automatically move to the Free plan. Your data is kept; you just lose access to paid features until you subscribe." },
              { q: "When will paid plans launch?", a: "We're setting up secure payment infrastructure and will launch paid plans soon. Join the beta in the meantime to get the Go Plan free for 30 days." },
              { q: "Can I get a refund?", a: "We offer a 3-day refund window from the date of payment. Contact support and we'll process it right away." },
            ].map(({ q, a }) => (
              <details key={q} className="mk-faq rounded-lg border px-6 py-1">
                <summary className="flex min-h-14 items-center justify-between gap-4 text-[17px]">
                  {q}
                  <span aria-hidden className="mk-chev text-[var(--mk-muted)] transition-transform">↓</span>
                </summary>
                <p className="mb-4 text-[16px] leading-relaxed text-[var(--mk-muted)]">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
