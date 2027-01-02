import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

export type Tint = "blue" | "green" | "amber" | "red" | "violet" | "pink" | "slate"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-ink text-paper [a&]:hover:opacity-90",
        secondary:
          "bg-side text-ink [a&]:hover:bg-hover",
        destructive:
          "bg-critical text-paper focus-visible:ring-critical/25 [a&]:hover:opacity-90",
        outline:
          "border-line-2 text-ink [a&]:hover:bg-hover",
        ghost: "[a&]:hover:bg-hover [a&]:hover:text-ink",
        link: "text-ink underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  tint,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
    tint?: Tint
  }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={tint ? "tint" : variant}
      className={cn(
        tint
          ? `at-${tint} tint inline-flex w-fit shrink-0 items-center gap-1 rounded-xs px-1.5 py-px text-[11.5px] font-medium whitespace-nowrap`
          : badgeVariants({ variant }),
        className
      )}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
