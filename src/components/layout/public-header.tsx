import { MarketingHeader } from "@/features/marketing/chrome";

/** Header for public pages — the shared marketing chrome (utility bar + sticky nav). */
export function PublicHeader({ signedIn }: { signedIn: boolean }) {
  return <MarketingHeader signedIn={signedIn} />;
}
