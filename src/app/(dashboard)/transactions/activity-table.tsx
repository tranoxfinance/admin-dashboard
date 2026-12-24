"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight } from "lucide-react";
import { EMPTY_VALUE, formatCurrency, formatDate } from "@/lib/format";
import type { ActivityItem, RiskLevel } from "@/lib/types";
import type { Dict } from "@/lib/i18n";
import { useDict } from "@/components/i18n-provider";
import { describeFailure } from "@/lib/activity-status";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/data-table";
import { ActivityDetailsDialog } from "./activity-details-dialog";
import { HoldReviewActions } from "./hold-review-actions";
import { ReverseTransactionButton } from "./reverse-transaction-button";

const STATUS_VARIANT: Record<
  string,
  "success" | "warning" | "info" | "destructive" | "outline"
> = {
  completed: "success",
  failed: "destructive",
  reversed: "outline",
  pending: "info",
  processing: "info",
  on_hold: "warning",
  cancelled: "outline",
};

export const ACTIVITY_TYPES = ["transfer", "topup", "withdrawal"] as const;
export const ACTIVITY_STATUSES = [
  "completed",
  "pending",
  "processing",
  "on_hold",
  "failed",
  "cancelled",
  "reversed",
] as const;

export function activityTypeOptions(dict: Dict) {
  const labels: Record<(typeof ACTIVITY_TYPES)[number], string> = {
    transfer: dict.transactions.typeTransfer,
    topup: dict.transactions.typeDeposit,
    withdrawal: dict.transactions.typeWithdrawal,
  };
  return ACTIVITY_TYPES.map((value) => ({ value, label: labels[value] }));
}

export function activityStatusOptions(dict: Dict) {
  const t = dict.transactions;
  const labels: Record<(typeof ACTIVITY_STATUSES)[number], string> = {
    completed: t.statusCompleted,
    pending: t.statusPending,
    processing: t.statusProcessing,
    on_hold: t.statusOnHold,
    failed: t.statusFailed,
    cancelled: t.statusCancelled,
    reversed: t.statusReversed,
  };
  return ACTIVITY_STATUSES.map((value) => ({ value, label: labels[value] }));
}

const RISK_VARIANT: Record<RiskLevel, "secondary" | "destructive" | "outline"> = {
  low: "secondary",
  medium: "outline",
  high: "destructive",
};

function riskLabel(dict: Dict, level: RiskLevel): string {
  if (level === "high") return dict.transactions.riskHigh;
  if (level === "medium") return dict.transactions.riskMedium;
  return dict.transactions.riskLow;
}

function buildColumns(
  dict: Dict,
  canManage: boolean,
): ColumnDef<ActivityItem>[] {
  const typeMeta: Record<
    ActivityItem["type"],
    { label: string; icon: typeof ArrowLeftRight }
  > = {
    transfer: { label: dict.transactions.typeTransfer, icon: ArrowLeftRight },
    topup: { label: dict.transactions.typeDeposit, icon: ArrowDownLeft },
    withdrawal: {
      label: dict.transactions.typeWithdrawal,
      icon: ArrowUpRight,
    },
  };
  const statusLabels: Record<string, string> = {
    completed: dict.transactions.statusCompleted,
    failed: dict.transactions.statusFailed,
    reversed: dict.transactions.statusReversed,
    pending: dict.transactions.statusPending,
    processing: dict.transactions.statusProcessing,
    on_hold: dict.transactions.statusOnHold,
    expired: dict.transactions.statusExpired,
    cancelled: dict.transactions.statusCancelled,
  };
  const columns: ColumnDef<ActivityItem>[] = [
    {
      accessorKey: "type",
      header: dict.transactions.colType,
      cell: ({ row }) => {
        const meta = typeMeta[row.original.type];
        return (
          <span className="flex items-center gap-1.5">
            <meta.icon className="size-3.5 text-muted-foreground" />
            {meta.label}
          </span>
        );
      },
    },
    {
      accessorKey: "amount",
      header: dict.transactions.colAmount,
      cell: ({ row }) => {
        const item = row.original;
        return (
          <span className="font-medium">
            {formatCurrency(item.amount, item.currency)}
            {item.secondaryAmount && item.secondaryCurrency ? (
              <span className="ml-1 font-normal text-muted-foreground">
                → {formatCurrency(item.secondaryAmount, item.secondaryCurrency)}
              </span>
            ) : null}
          </span>
        );
      },
    },
    {
      accessorKey: "status",
      header: dict.common.status,
      cell: ({ row }) =>
        row.original.status === "on_hold" ? (
          <div className="flex flex-col gap-1">
            <Badge className="w-fit" variant="warning">
              {dict.transactions.statusOnHold}
            </Badge>
            {row.original.heldReason ? (
              <span className="max-w-xs text-wrap text-xs text-muted-foreground">
                {row.original.heldReason}
              </span>
            ) : null}
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <Badge
              className="w-fit"
              variant={STATUS_VARIANT[row.original.status] ?? "outline"}
            >
              {statusLabels[row.original.status] ?? row.original.status}
            </Badge>
            {row.original.payoutRetryAt ? (
              <span className="text-xs text-warning">
                {dict.transactions.retryScheduled(
                  formatDate(row.original.payoutRetryAt, dict.common.dateLocale),
                )}
              </span>
            ) : row.original.failureReason &&
              (row.original.status === "failed" ||
                row.original.status === "reversed") ? (
              <span className="max-w-xs text-wrap text-xs text-muted-foreground">
                {describeFailure(dict, row.original.failureReason)}
              </span>
            ) : null}
          </div>
        ),
    },
    {
      id: "risk",
      header: dict.transactions.colRisk,
      accessorFn: (row) => row.riskLevel ?? "",
      cell: ({ row }) => {
        const level = row.original.riskLevel;
        if (!level) {
          return EMPTY_VALUE;
        }
        return (
          <Badge variant={RISK_VARIANT[level]}>{riskLabel(dict, level)}</Badge>
        );
      },
    },
    {
      accessorKey: "initiatedAt",
      header: dict.transactions.colInitiated,
      cell: ({ row }) =>
        formatDate(row.original.initiatedAt, dict.common.dateLocale),
    },
  ];
  if (canManage) {
    columns.push({
      id: "actions",
      header: () => <div className="text-right">{dict.common.actions}</div>,
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-2">
          {row.original.type === "transfer" &&
          row.original.status === "on_hold" ? (
            <HoldReviewActions transactionId={row.original.id} />
          ) : row.original.type === "transfer" &&
            row.original.status === "completed" ? (
            <ReverseTransactionButton transactionId={row.original.id} />
          ) : null}
          <ActivityDetailsDialog item={row.original} />
        </div>
      ),
    });
  }
  return columns;
}

export function ActivityTable({
  data,
  canManage,
  emptyMessage,
  serverPaged = false,
  toolbar,
}: {
  data: ActivityItem[];
  canManage: boolean;
  emptyMessage?: string;
  serverPaged?: boolean;
  toolbar?: React.ReactNode;
}) {
  const dict = useDict();
  const columns = useMemo(
    () => buildColumns(dict, canManage),
    [dict, canManage],
  );
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder={dict.transactions.search}
      emptyMessage={emptyMessage ?? dict.transactions.empty}
      serverPaged={serverPaged}
      toolbar={toolbar}
    />
  );
}
