"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { LayoutGrid } from "@/components/icons";
import { cn } from "@/lib/utils";

interface CategoryCount {
  category: string;
  count: number;
}

/** Horizontal category browser shown above the problems list */
export function CategoryChips() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get("category");

  const { data } = useQuery<{ categories: CategoryCount[] }>({
    queryKey: ["question-categories"],
    queryFn: async () => {
      const res = await fetch("/api/questions/categories");
      if (!res.ok) throw new Error("Failed to load categories");
      return res.json();
    },
    staleTime: 60_000,
  });

  const categories = data?.categories ?? [];
  if (categories.length === 0) return null;

  function select(category: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (category) params.set("category", category);
    else params.delete("category");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      <button
        type="button"
        onClick={() => select(null)}
        className={cn(
          "flex shrink-0 items-center gap-1.5 rounded-pill border px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-[140ms]",
          !active
            ? "border-ink bg-ink text-paper"
            : "border-line-2 bg-raised text-ink-2 hover:bg-hover hover:text-ink",
        )}
      >
        <LayoutGrid className="size-3.5" />
        All
      </button>
      {categories.map((entry) => (
        <button
          key={entry.category}
          type="button"
          onClick={() =>
            select(active === entry.category ? null : entry.category)
          }
          className={cn(
            "shrink-0 rounded-pill border px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-[140ms]",
            active === entry.category
              ? "border-ink bg-ink text-paper"
              : "border-line-2 bg-raised text-ink-2 hover:bg-hover hover:text-ink",
          )}
        >
          {entry.category}
          <span
            className={cn(
              "ml-1.5 font-mono tabular-nums",
              active === entry.category
                ? "text-paper/80"
                : "text-ink-3",
            )}
          >
            {entry.count}
          </span>
        </button>
      ))}
    </div>
  );
}
