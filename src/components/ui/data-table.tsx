"use client";

import * as React from "react";
import { ChevronDown } from "@/components/icons";
import { cn } from "@/lib/utils";
import { Skeleton } from "./skeleton";

export type SortState = { key: string; direction: "asc" | "desc" };

export type TableColumn<T> = {
  key: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  /** Right-aligned mono for amounts, counts, and dates. */
  numeric?: boolean;
  sortable?: boolean;
  className?: string;
};

type DataTableProps<T> = {
  rows: readonly T[];
  getKey: (row: T) => string;
  columns: TableColumn<T>[];
  sort?: SortState | null;
  onSortChange?: (sort: SortState) => void;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  emptyTitle: React.ReactNode;
  label: string;
  "data-testid"?: string;
};

/**
 * Paper-and-ink DataTable (DESIGN.md §4): sticky bg-side header, 40px rows,
 * hairline dividers, right-aligned numeric mono cells, and keyboard-accessible sort.
 */
export function DataTable<T>({
  rows,
  getKey,
  columns,
  sort,
  onSortChange,
  onRowClick,
  loading,
  emptyTitle,
  label,
  "data-testid": testId,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="flex flex-col gap-2" aria-busy="true" aria-label="Loading">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-10" />
        ))}
      </div>
    );
  }
  if (rows.length === 0) {
    return (
      <div
        data-testid={testId}
        className="flex flex-col items-center gap-3 rounded-tile py-10 text-center text-[13.5px] text-ink-3 shadow-[inset_0_0_0_1px_var(--line)]"
      >
        {emptyTitle}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-tile shadow-[inset_0_0_0_1px_var(--line)]">
      <table
        aria-label={label}
        data-testid={testId}
        className="w-full border-collapse text-left text-[13.5px] text-ink"
      >
        <thead className="bg-side">
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key;
              return (
                <th
                  key={c.key}
                  scope="col"
                  className={cn(
                    "h-9 px-3 text-[12.5px] font-medium whitespace-nowrap text-ink-3",
                    c.numeric && "text-right",
                    c.className,
                  )}
                  aria-sort={
                    active
                      ? sort.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                >
                  {c.sortable && onSortChange ? (
                    <button
                      type="button"
                      onClick={() =>
                        onSortChange({
                          key: c.key,
                          direction:
                            active && sort.direction === "asc" ? "desc" : "asc",
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-tab hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {c.header}
                      {active && (
                        <ChevronDown
                          className={cn(
                            "size-3.5",
                            sort.direction === "asc" && "rotate-180",
                          )}
                        />
                      )}
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr
              key={getKey(row)}
              className={cn(
                "hover:bg-hover",
                onRowClick &&
                  "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              )}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={
                onRowClick
                  ? (e) => e.key === "Enter" && onRowClick(row)
                  : undefined
              }
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cn(
                    "h-10 px-3 align-middle",
                    c.numeric && "text-right font-mono tabular-nums",
                    c.className,
                  )}
                >
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
