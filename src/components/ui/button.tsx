import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { Loader2 } from "@/components/icons"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-ctl text-sm font-medium whitespace-nowrap select-none transition-[background-color,color,opacity,box-shadow] duration-[140ms] ease-sw outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-ink text-paper hover:opacity-90 active:opacity-85",
        destructive:
          "bg-critical text-paper hover:opacity-90 focus-visible:ring-critical/25",
        outline:
          "bg-raised text-ink shadow-[inset_0_0_0_1px_var(--line-2)] hover:bg-hover active:bg-press",
        secondary:
          "bg-side text-ink hover:bg-hover active:bg-press",
        ghost:
          "text-ink-2 hover:bg-hover hover:text-ink active:bg-press",
        link: "text-ink-2 underline-offset-4 hover:text-ink hover:underline",
      },
      size: {
        // Preserves legacy sizes while supporting DESIGN.md md/lg/icon touch targets
        default: "h-10 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-tab px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1.5 rounded-ctl px-2.5 text-[12.5px] has-[>svg]:px-2",
        md: "h-8 px-3 text-[13px] pointer-coarse:h-10",
        lg: "h-10 px-4 text-[14px] has-[>svg]:px-3.5",
        icon: "size-8 rounded-tab pointer-coarse:size-10",
        "icon-xs": "size-6 rounded-tab [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-tab",
        "icon-lg": "size-12 rounded-ctl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Loader2 aria-hidden className="size-3.5 animate-spin" />}
          {children}
        </>
      )}
    </Comp>
  )
}

export { Button, buttonVariants }
