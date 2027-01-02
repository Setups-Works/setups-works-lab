import * as React from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  action,
  className,
}: {
  title: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 py-10 text-center text-[13.5px] text-ink-3",
        className,
      )}
    >
      <p>{title}</p>
      {action}
    </div>
  );
}
