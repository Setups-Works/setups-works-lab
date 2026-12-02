import { MarketingHeader, MarketingFooter } from "@/features/marketing/chrome";
import { PageAura } from "@/components/shared/reactbits-kit";

/** Shell for info pages (about, contact, terms, privacy…): marketing chrome around a narrow column. */
export function InfoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-svh flex-col overflow-x-clip bg-[var(--mk-surface)] text-[var(--mk-ink)]">
      <MarketingHeader />
      <div className="relative flex-1">
        <PageAura height={420} />
        <main className="relative z-10 mx-auto w-full max-w-4xl px-6 py-14">{children}</main>
      </div>
      <MarketingFooter />
    </div>
  );
}
