import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Dict } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { PAGE_SIZE, PAGINATION_SIBLINGS, pageCountFor } from "@/lib/pagination";
import { cn } from "@/lib/utils";

type PageSlot = number | "gap";

function pageSlots(page: number, pageCount: number): PageSlot[] {
  const first = Math.max(2, page - PAGINATION_SIBLINGS);
  const last = Math.min(pageCount - 1, page + PAGINATION_SIBLINGS);
  const slots: PageSlot[] = [1];
  if (first > 2) slots.push("gap");
  for (let value = first; value <= last; value += 1) slots.push(value);
  if (last < pageCount - 1) slots.push("gap");
  if (pageCount > 1) slots.push(pageCount);
  return slots;
}

export function ServerPagination({
  dict,
  page,
  total,
  pageSize = PAGE_SIZE,
  hrefFor,
  onPageChange,
  disabled = false,
}: {
  dict: Dict;
  page: number;
  total: number;
  pageSize?: number;
  hrefFor?: (page: number) => string;
  onPageChange?: (page: number) => void;
  disabled?: boolean;
}) {
  const pageCount = pageCountFor(total, pageSize);
  if (total === 0) {
    return null;
  }
  const current = Math.min(page, pageCount);
  const rangeStart = (current - 1) * pageSize + 1;
  const rangeEnd = Math.min(total, current * pageSize);

  function control(
    target: number,
    content: React.ReactNode,
    options: { active?: boolean; label: string; size: "icon-sm" | "sm" },
  ) {
    const blocked = disabled || target < 1 || target > pageCount;
    const variant = options.active ? "default" : "outline";
    const className = cn("tabular-nums", options.size === "sm" && "min-w-7");
    if (hrefFor && !blocked && !options.active) {
      return (
        <Button
          key={options.label}
          variant={variant}
          size={options.size}
          className={className}
          aria-label={options.label}
          nativeButton={false}
          render={<Link href={hrefFor(target)} scroll={false} />}
        >
          {content}
        </Button>
      );
    }
    return (
      <Button
        key={options.label}
        variant={variant}
        size={options.size}
        className={className}
        aria-label={options.label}
        aria-current={options.active ? "page" : undefined}
        disabled={blocked}
        onClick={
          onPageChange && !options.active ? () => onPageChange(target) : undefined
        }
      >
        {content}
      </Button>
    );
  }

  return (
    <nav
      aria-label={dict.common.pagination}
      className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground"
    >
      <span className="tabular-nums">
        {dict.common.showingRange(
          rangeStart.toLocaleString(),
          rangeEnd.toLocaleString(),
          total.toLocaleString(),
        )}
      </span>
      {pageCount > 1 ? (
        <div className="flex items-center gap-1">
          {control(current - 1, <ChevronLeft />, {
            label: dict.common.previous,
            size: "icon-sm",
          })}
          {pageSlots(current, pageCount).map((slot, index) =>
            slot === "gap" ? (
              <span key={`gap-${index}`} className="px-1" aria-hidden>
                …
              </span>
            ) : (
              control(slot, slot, {
                active: slot === current,
                label: dict.common.goToPage(slot),
                size: "sm",
              })
            ),
          )}
          {control(current + 1, <ChevronRight />, {
            label: dict.common.next,
            size: "icon-sm",
          })}
        </div>
      ) : null}
    </nav>
  );
}
