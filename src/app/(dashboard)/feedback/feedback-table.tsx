"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/format";
import type { Dict } from "@/lib/i18n";
import type { FeedbackCategory, FeedbackRow } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useDict } from "@/components/i18n-provider";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { feedbackCategoryLabel } from "./feedback-filters";
import { MarkFeedbackReadButton } from "./mark-feedback-read-button";

const MAX_RATING = 5;

const CATEGORY_VARIANT: Record<
  FeedbackCategory,
  "info" | "destructive" | "success" | "secondary"
> = {
  idea: "info",
  problem: "destructive",
  praise: "success",
  other: "secondary",
};

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={label}>
      {Array.from({ length: MAX_RATING }, (_, index) => (
        <Star
          key={index}
          aria-hidden
          className={cn(
            "size-4",
            index < rating
              ? "fill-warning text-warning"
              : "text-muted-foreground/40",
          )}
        />
      ))}
    </span>
  );
}

function buildColumns(
  dict: Dict,
  canMarkRead: boolean,
): ColumnDef<FeedbackRow>[] {
  const t = dict.feedback;
  return [
    {
      id: "customer",
      header: t.colCustomer,
      accessorFn: (row) => row.user?.name ?? "",
      cell: ({ row }) => {
        const user = row.original.user;
        if (!user) {
          return dict.common.unknownUser;
        }
        return (
          <Link
            href={`/users/${user.id}`}
            className="font-medium text-primary hover:underline"
          >
            {user.name || dict.common.unknownUser}
          </Link>
        );
      },
    },
    {
      accessorKey: "rating",
      header: t.colRating,
      cell: ({ row }) => (
        <Stars
          rating={row.original.rating}
          label={t.ratingLabel(row.original.rating)}
        />
      ),
    },
    {
      accessorKey: "category",
      header: t.colType,
      cell: ({ row }) => (
        <Badge variant={CATEGORY_VARIANT[row.original.category]}>
          {feedbackCategoryLabel(dict, row.original.category)}
        </Badge>
      ),
    },
    {
      accessorKey: "message",
      header: t.colMessage,
      cell: ({ row }) =>
        row.original.message ? (
          <p
            className={cn(
              "max-w-md whitespace-pre-line break-words",
              !row.original.readAt && "font-medium",
            )}
          >
            {row.original.message}
          </p>
        ) : (
          <span className="text-muted-foreground">{t.noMessage}</span>
        ),
    },
    {
      id: "app",
      header: t.colApp,
      accessorFn: (row) => row.appVersion ?? "",
      cell: ({ row }) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          {[
            row.original.platform === "ios"
              ? "iOS"
              : row.original.platform === "android"
                ? "Android"
                : "",
            row.original.appVersion ?? "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: t.colReceived,
      cell: ({ row }) => (
        <span className="whitespace-nowrap">
          {formatDate(row.original.createdAt, dict.common.dateLocale)}
        </span>
      ),
    },
    {
      id: "actions",
      header: dict.common.actions,
      enableSorting: false,
      cell: ({ row }) =>
        row.original.readAt ? (
          <Badge variant="outline">{t.read}</Badge>
        ) : canMarkRead ? (
          <MarkFeedbackReadButton id={row.original.id} />
        ) : null,
    },
  ];
}

export function FeedbackTable({
  data,
  canMarkRead,
}: {
  data: FeedbackRow[];
  canMarkRead: boolean;
}) {
  const dict = useDict();
  const columns = useMemo(
    () => buildColumns(dict, canMarkRead),
    [dict, canMarkRead],
  );
  return (
    <DataTable
      columns={columns}
      data={data}
      emptyMessage={dict.feedback.empty}
    />
  );
}
