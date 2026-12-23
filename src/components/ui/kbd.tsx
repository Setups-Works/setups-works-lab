import * as React from "react";
import { cn } from "@/lib/utils";

export function Kbd({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-xs px-1 font-mono text-[11px] text-ink-3 shadow-[inset_0_0_0_1px_var(--line-2)]",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
