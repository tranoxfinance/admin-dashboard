"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { EMPTY_VALUE, formatDate, shortId, summarizeUserAgent } from "@/lib/format";
import { humanizeAction } from "@/lib/activity";
import type { AdminLogRow } from "@/lib/types";
import type { Dict } from "@/lib/i18n";
import { useDict } from "@/components/i18n-provider";
import { DataTable } from "@/components/data-table";

function buildColumns(dict: Dict): ColumnDef<AdminLogRow>[] {
  return [
    {
      accessorKey: "adminEmail",
      header: dict.adminLogs.colAdmin,
      cell: ({ row }) => (
        <span className="font-medium">{row.original.adminEmail ?? EMPTY_VALUE}</span>
      ),
    },
    {
      accessorKey: "action",
      header: dict.adminLogs.colAction,
      cell: ({ row }) => humanizeAction(row.original.action),
    },
    {
      id: "entity",
      header: dict.adminLogs.colEntity,
      accessorFn: (row) =>
        `${row.entityType ?? ""} ${row.entityId ?? ""}`.trim(),
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.entityType ?? EMPTY_VALUE}
          {row.original.entityId ? ` · ${shortId(row.original.entityId)}` : ""}
        </span>
      ),
    },
    {
      accessorKey: "ipAddress",
      header: dict.adminLogs.colIp,
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.ipAddress ?? EMPTY_VALUE}
        </span>
      ),
    },
    {
      id: "device",
      header: dict.adminLogs.colDevice,
      accessorFn: (row) => row.userAgent ?? "",
      cell: ({ row }) => (
        <span
          className="text-muted-foreground"
          title={row.original.userAgent ?? undefined}
        >
          {summarizeUserAgent(row.original.userAgent) ?? EMPTY_VALUE}
        </span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: dict.adminLogs.colWhen,
      cell: ({ row }) =>
        formatDate(row.original.createdAt, dict.common.dateLocale),
    },
  ];
}

export function AdminLogsTable({
  data,
  serverPaged = false,
}: {
  data: AdminLogRow[];
  serverPaged?: boolean;
}) {
  const dict = useDict();
  const columns = useMemo(() => buildColumns(dict), [dict]);
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder={dict.adminLogs.search}
      emptyMessage={dict.adminLogs.empty}
      serverPaged={serverPaged}
    />
  );
}
