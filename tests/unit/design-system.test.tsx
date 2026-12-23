import { fireEvent, render, screen } from "@testing-library/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Segmented } from "@/components/ui/choice";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import {
  formatCount,
  formatDate,
  formatDateLong,
  formatFileSize,
  formatFinancialYear,
  formatMoney,
} from "@/components/ui/format";
import { Input, PasswordInput } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { pageRangeText, Pagination } from "@/components/ui/list";
import { PageHeader } from "@/components/ui/page-header";
import { Wordmark } from "@/components/ui/wordmark";

describe("Stage 4 Design System — formatters & UI primitives", () => {
  describe("formatters", () => {
    it("formats Indian currency strings accurately without floats", () => {
      expect(formatMoney("123456.5000")).toBe("₹1,23,456.50");
      expect(formatMoney("1234.996")).toBe("₹1,235.00");
      expect(formatMoney("-500.2")).toBe("−₹500.20");
      expect(formatMoney("")).toBe("");
    });

    it("formats dates, financial years, counts, and file sizes", () => {
      expect(formatDate("2026-12-22")).toBe("22 Dec 2026");
      expect(formatDateLong("2026-04-01")).toBe("1 April 2026");
      expect(formatFinancialYear("2026-04-01", "2027-03-31")).toBe("FY 2026-27");
      expect(formatCount(154823)).toBe("1,54,823");
      expect(formatFileSize(512)).toBe("512 B");
      expect(formatFileSize(2048)).toBe("2.0 KB");
    });
  });

  describe("primitives", () => {
    it("renders Button loading state and disables interaction", () => {
      render(<Button loading>Save</Button>);
      const btn = screen.getByRole("button", { name: "Save" });
      expect(btn).toBeDisabled();
      expect(btn).toHaveAttribute("aria-busy", "true");
    });

    it("renders Badge with at-<tint> tint classes", () => {
      render(<Badge tint="amber">Exp 03/27</Badge>);
      const badge = screen.getByText("Exp 03/27");
      expect(badge).toHaveClass("at-amber", "tint");
    });

    it("renders Callout with accessible role for critical vs info", () => {
      const { rerender } = render(<Callout tone="info">Saved draft</Callout>);
      expect(screen.getByRole("status")).toHaveTextContent("Saved draft");

      rerender(<Callout tone="critical">Couldn’t save that.</Callout>);
      expect(screen.getByRole("alert")).toHaveTextContent("Couldn’t save that.");
    });

    it("renders PageHeader, EmptyState, Kbd, and Wordmark", () => {
      render(
        <div>
          <Wordmark>Setups Works Lab</Wordmark>
          <PageHeader
            eyebrow="Workspace"
            title="Problems"
            description="Practice DSA."
            actions={<Button size="md">New</Button>}
          />
          <EmptyState title="Nothing here yet." />
          <Kbd>Ctrl+K</Kbd>
        </div>,
      );
      expect(screen.getByText("Setups Works Lab")).toHaveClass("font-brand");
      expect(
        screen.getByRole("heading", { name: "Problems" }),
      ).toBeInTheDocument();
      expect(screen.getByText("Nothing here yet.")).toBeInTheDocument();
      expect(screen.getByText("Ctrl+K")).toHaveClass("font-mono");
    });

    it("wires Field label, hint, error, and PasswordInput toggle", () => {
      render(
        <Field label="Password" error="Too short" required>
          <PasswordInput placeholder="Enter password" />
        </Field>,
      );
      const input = screen.getByPlaceholderText("Enter password");
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(input).toHaveAttribute("aria-required", "true");
      expect(screen.getByRole("alert")).toHaveTextContent("Too short");

      const toggle = screen.getByRole("button", { name: "Show password" });
      fireEvent.click(toggle);
      expect(input).toHaveAttribute("type", "text");
    });

    it("renders Input prefix and suffix slots", () => {
      render(<Input prefix="+91" suffix={<span>IN</span>} aria-label="Phone" />);
      expect(screen.getByText("+91")).toBeInTheDocument();
      expect(screen.getByText("IN")).toBeInTheDocument();
    });

    it("supports Segmented radio selection", () => {
      const onChange = jest.fn();
      render(
        <Segmented
          aria-label="Density"
          value="all"
          onValueChange={onChange}
          options={[
            { value: "all", label: "All" },
            { value: "solved", label: "Solved" },
          ]}
        />,
      );
      fireEvent.click(screen.getByRole("radio", { name: "Solved" }));
      expect(onChange).toHaveBeenCalledWith("solved");
    });

    it("renders DataTable with sortable header and numeric right-alignment", () => {
      const onSort = jest.fn();
      render(
        <DataTable
          label="Ledger"
          rows={[{ id: "1", title: "Pro Plan", amount: "₹499.00" }]}
          getKey={(r) => r.id}
          sort={{ key: "amount", direction: "asc" }}
          onSortChange={onSort}
          emptyTitle="No rows"
          columns={[
            { key: "title", header: "Item", cell: (r) => r.title },
            {
              key: "amount",
              header: "Amount",
              numeric: true,
              sortable: true,
              cell: (r) => r.amount,
            },
          ]}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Amount" }));
      expect(onSort).toHaveBeenCalledWith({ key: "amount", direction: "desc" });
      expect(screen.getByText("₹499.00")).toHaveClass("text-right", "font-mono");
    });

    it("renders Pagination range text and triggers page change", () => {
      expect(pageRangeText(0, 20, 45)).toBe("Showing 1–20 of 45");
      const onPage = jest.fn();
      render(
        <Pagination
          page={0}
          size={20}
          totalItems={45}
          totalPages={3}
          onPageChange={onPage}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Next" }));
      expect(onPage).toHaveBeenCalledWith(1);
    });

    it("renders ConfirmDialog and invokes onConfirm", () => {
      const onConfirm = jest.fn();
      render(
        <ConfirmDialog
          open
          onOpenChange={() => {}}
          title="Delete item?"
          description="This cannot be undone."
          confirmLabel="Delete"
          tone="destructive"
          onConfirm={onConfirm}
        />,
      );
      fireEvent.click(screen.getByTestId("confirm-action"));
      expect(onConfirm).toHaveBeenCalledTimes(1);
    });
  });
});
