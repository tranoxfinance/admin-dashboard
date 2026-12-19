"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Dict } from "@/lib/i18n";
import type { ReferralRow, ReferralStatus } from "@/lib/types";
import { useDict } from "@/components/i18n-provider";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";

const STATUS_VARIANT: Record<ReferralStatus, "warning" | "info" | "success"> = {
  pending: "warning",
  qualified: "info",
  rewarded: "success",
};

function statusLabel(dict: Dict, status: ReferralStatus): string {
  const t = dict.referrals;
  if (status === "rewarded") {
    return t.statusRewarded;
  }
  return status === "qualified" ? t.statusQualified : t.statusPending;
}

function buildColumns(dict: Dict): ColumnDef<ReferralRow>[] {
  const t = dict.referrals;
  return [
    {
      id: "referrer",
      header: t.colInviter,
      accessorFn: (row) => row.referrer?.name ?? "",
      cell: ({ row }) => row.original.referrer?.name ?? "",
    },
    {
      id: "referred",
      header: t.colFriend,
      accessorFn: (row) => row.referred?.name ?? "",
      cell: ({ row }) => row.original.referred?.name ?? "",
    },
    {
      accessorKey: "status",
      header: t.colStatus,
      cell: ({ row }) => (
        <Badge variant={STATUS_VARIANT[row.original.status]}>
          {statusLabel(dict, row.original.status)}
        </Badge>
      ),
    },
    {
      accessorKey: "createdAt",
      header: t.colJoined,
      cell: ({ row }) =>
        formatDate(row.original.createdAt, dict.common.dateLocale),
    },
    {
      id: "reward",
      header: t.colReward,
      accessorFn: (row) => row.rewardAmount ?? "",
      cell: ({ row }) =>
        row.original.rewardAmount && row.original.rewardCurrency ? (
          <span className="tabular-nums">
            {formatCurrency(
              row.original.rewardAmount,
              row.original.rewardCurrency,
            )}
          </span>
        ) : null,
    },
  ];
}

export function ReferralsTable({ data }: { data: ReferralRow[] }) {
  const dict = useDict();
  const columns = useMemo(() => buildColumns(dict), [dict]);
  return (
    <DataTable
      columns={columns}
      data={data}
      emptyMessage={dict.referrals.empty}
    />
  );
}
