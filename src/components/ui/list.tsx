"use client";

import * as React from "react";
import { forwardRef, useEffect, useImperativeHandle, useRef, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Search, X } from "@/components/icons";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Input } from "./input";
import { Kbd } from "./kbd";
import { Skeleton } from "./skeleton";

const MD = "(min-width: 768px)";

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const m = matchMedia(query);
      m.addEventListener("change", onChange);
      return () => m.removeEventListener("change", onChange);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  slashToFocus?: boolean;
  className?: string;
  "data-testid"?: string;
};

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput(
    { value, onChange, placeholder, label, slashToFocus = true, className, ...rest },
    ref,
  ) {
    const inner = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inner.current as HTMLInputElement);

    useEffect(() => {
      if (!slashToFocus) return;
      const onKey = (e: KeyboardEvent) => {
        const typing =
          e.target instanceof HTMLElement &&
          e.target.closest("input, textarea, select, [contenteditable]");
        if (e.key === "/" && !typing) {
          e.preventDefault();
          inner.current?.focus();
        }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [slashToFocus]);

    return (
      <div className={cn("relative flex items-center sm:w-[360px]", className)}>
        <Search className="pointer-events-none absolute left-3 size-4 text-ink-3" />
        <Input
          ref={inner}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && value) {
              e.stopPropagation();
              onChange("");
            }
          }}
          placeholder={placeholder}
          aria-label={slashToFocus ? `${label} (press /)` : label}
          className="h-9 pr-9 pl-9"
          data-testid={rest["data-testid"]}
        />
        {slashToFocus && (
          <Kbd className="pointer-events-none absolute right-2 hidden sm:inline-flex">
            /
          </Kbd>
        )}
      </div>
    );
  },
);

export function FilterBar({
  children,
  onClear,
  canClear,
  className,
  "data-testid": testId,
}: {
  children: React.ReactNode;
  onClear?: () => void;
  canClear?: boolean;
  className?: string;
  "data-testid"?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 md:flex md:flex-wrap md:items-end [&>*]:md:w-[220px]",
        className,
      )}
      data-testid={testId}
    >
      {children}
      {onClear && (
        <Button
          variant="ghost"
          onClick={onClear}
          disabled={!canClear}
          className="self-end justify-self-start md:w-auto"
        >
          <X className="size-4" />
          Clear filters
        </Button>
      )}
    </div>
  );
}

export function pageRangeText(
  page: number,
  size: number,
  total: number,
  noun = "entries",
): string {
  if (total <= 0) return `No ${noun}`;
  const first = page * size + 1;
  const last = Math.min(total, (page + 1) * size);
  return `Showing ${first}–${last} of ${total}`;
}

export function Pagination({
  page,
  size,
  totalItems,
  totalPages,
  onPageChange,
  busy,
  noun,
  previousLabel = "Previous",
  nextLabel = "Next",
}: {
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  busy?: boolean;
  noun?: string;
  previousLabel?: string;
  nextLabel?: string;
}) {
  if (totalItems <= 0) return null;
  return (
    <nav
      aria-label="Pages"
      className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-ink-3"
    >
      <span aria-live="polite">{pageRangeText(page, size, totalItems, noun)}</span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page === 0 || busy}
          onClick={() => onPageChange(page - 1)}
        >
          <ArrowLeft className="size-3.5" />
          {previousLabel}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page + 1 >= totalPages || busy}
          onClick={() => onPageChange(page + 1)}
        >
          {nextLabel}
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    </nav>
  );
}

export type DataColumn<T> = {
  id: string;
  header: React.ReactNode;
  track: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
};

type DataListProps<T> = {
  items: readonly T[];
  getKey: (row: T) => string;
  columns: DataColumn<T>[];
  stacked: (row: T) => React.ReactNode;
  compact?: boolean;
  onSelect?: (row: T) => void;
  selectedKey?: string | null;
  loading?: boolean;
  emptyTitle: React.ReactNode;
  "data-testid"?: string;
};

export function DataList<T>({
  items,
  getKey,
  columns,
  stacked,
  compact,
  onSelect,
  selectedKey,
  loading,
  emptyTitle,
  "data-testid": testId,
}: DataListProps<T>) {
  const wide = useMediaQuery(MD) && !compact;
  if (loading) {
    return (
      <div className="flex flex-col gap-2" aria-busy="true" aria-label="Loading">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12" />
        ))}
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <div
        data-testid={testId}
        className="flex flex-col items-center gap-3 rounded-tile py-10 text-center text-[13.5px] text-ink-3 shadow-[inset_0_0_0_1px_var(--line)]"
      >
        {emptyTitle}
      </div>
    );
  }
  const tracks = columns.map((c) => c.track).join(" ");
  const rowClass = (key: string) =>
    cn(
      "w-full px-4 py-2.5 text-left",
      onSelect && "hover:bg-hover",
      wide ? "grid min-h-10 items-center gap-3" : "flex flex-col gap-1",
      selectedKey === key && "bg-accent-wash",
    );

  return (
    <div className="overflow-hidden rounded-tile shadow-[inset_0_0_0_1px_var(--line)]">
      {wide && (
        <div
          className="grid gap-3 border-b border-line bg-side px-4 py-2 text-[12.5px] font-medium text-ink-3"
          style={{ gridTemplateColumns: tracks }}
          aria-hidden="true"
        >
          {columns.map((c) => (
            <span key={c.id} className={c.className}>
              {c.header}
            </span>
          ))}
        </div>
      )}
      <ul className="flex flex-col divide-y divide-line" data-testid={testId}>
        {items.map((row) => {
          const key = getKey(row);
          const body = wide
            ? columns.map((c) => (
                <span key={c.id} className={cn("min-w-0", c.className)}>
                  {c.cell(row)}
                </span>
              ))
            : stacked(row);
          return (
            <li key={key}>
              {onSelect ? (
                <button
                  type="button"
                  onClick={() => onSelect(row)}
                  aria-current={selectedKey === key ? "true" : undefined}
                  className={rowClass(key)}
                  style={wide ? { gridTemplateColumns: tracks } : undefined}
                >
                  {body}
                </button>
              ) : (
                <div
                  className={rowClass(key)}
                  style={wide ? { gridTemplateColumns: tracks } : undefined}
                >
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
