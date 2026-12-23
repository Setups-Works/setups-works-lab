import * as React from "react";
import { cn } from "@/lib/utils";

/** Product wordmark in Instrument Serif (DESIGN.md §2 & §7). */
export function Wordmark({
  children = "Setups Works Lab",
  className,
  size = 22,
}: {
  children?: React.ReactNode;
  className?: string;
  size?: number;
}) {
  return (
    <span
      className={cn("font-brand leading-none tracking-[-0.02em] text-ink", className)}
      style={{ fontSize: size }}
    >
      {children}
    </span>
  );
}
