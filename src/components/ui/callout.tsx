import * as React from "react";
import { AlertTriangle, CheckCircle2, InfoIcon, XCircle } from "@/components/icons";
import { cn } from "@/lib/utils";

const CALLOUT = {
  info: { Icon: InfoIcon, tone: "text-data" },
  success: { Icon: CheckCircle2, tone: "text-success" },
  warning: { Icon: AlertTriangle, tone: "text-warning" },
  critical: { Icon: XCircle, tone: "text-critical" },
} as const;

/** Inline status/feedback callout. Colour is never the only signal: icon + text. */
export function Callout({
  tone = "info",
  title,
  children,
  action,
  className,
  "data-testid": testId,
}: {
  tone?: keyof typeof CALLOUT;
  title?: React.ReactNode;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  "data-testid"?: string;
}) {
  const { Icon, tone: color } = CALLOUT[tone];
  return (
    <div
      data-testid={testId}
      role={tone === "critical" ? "alert" : "status"}
      className={cn(
        "flex gap-2.5 rounded-tile bg-side px-3 py-2.5 text-[13px] shadow-[inset_0_0_0_1px_var(--line)]",
        className,
      )}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", color)} aria-hidden />
      <div className="min-w-0 flex-1">
        {title && <p className="font-medium text-ink">{title}</p>}
        {children && <div className="text-ink-2">{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}
