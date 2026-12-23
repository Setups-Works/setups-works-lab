"use client";

import * as React from "react";
import { Eye, EyeOff } from "@/components/icons";
import { cn } from "@/lib/utils";

export const controlClass =
  "w-full min-w-0 rounded-ctl bg-raised text-ink placeholder:text-ink-4 shadow-[inset_0_0_0_1px_var(--line-2)] outline-none " +
  "transition-shadow duration-[140ms] focus:shadow-[inset_0_0_0_1px_var(--line-3)] " +
  "aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--critical)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-sunken disabled:text-ink-3 disabled:opacity-60 read-only:bg-sunken";

export type InputProps = Omit<React.ComponentProps<"input">, "prefix"> & {
  /** Text or icon shown inside the left edge (e.g. "+91"). */
  prefix?: React.ReactNode;
  /** Element inside the right edge. */
  suffix?: React.ReactNode;
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, type, prefix, suffix, ...props },
  ref,
) {
  if (!prefix && !suffix) {
    return (
      <input
        ref={ref}
        type={type}
        data-slot="input"
        className={cn(
          controlClass,
          "h-10 px-3 py-1 text-base file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-ink md:text-sm",
          className,
        )}
        {...props}
      />
    );
  }

  return (
    <div className="relative flex items-center">
      {prefix && (
        <span className="pointer-events-none absolute left-3 text-[13.5px] text-ink-3">
          {prefix}
        </span>
      )}
      <input
        ref={ref}
        type={type}
        data-slot="input"
        className={cn(
          controlClass,
          "h-10 px-3 py-1 text-base md:text-sm",
          prefix ? "pl-11" : "",
          suffix ? "pr-24" : "",
          className,
        )}
        {...props}
      />
      {suffix && <span className="absolute right-1 flex items-center">{suffix}</span>}
    </div>
  );
});

const PasswordInput = React.forwardRef<
  HTMLInputElement,
  Omit<InputProps, "type" | "prefix" | "suffix">
>(function PasswordInput({ className, ...props }, ref) {
  const [shown, setShown] = React.useState(false);
  return (
    <div className="relative flex items-center">
      <input
        ref={ref}
        type={shown ? "text" : "password"}
        data-slot="input"
        {...props}
        className={cn(controlClass, "h-10 pr-10 pl-3 text-base md:text-sm", className)}
      />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        className="absolute right-1 grid size-8 place-items-center rounded-tab text-ink-3 hover:bg-hover hover:text-ink"
      >
        {shown ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
      </button>
    </div>
  );
});

export { Input, PasswordInput };
