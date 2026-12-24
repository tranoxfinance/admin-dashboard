"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { EMPTY_VALUE, formatDate, shortId } from "@/lib/format";
import { humanizeAction } from "@/lib/activity";
import type { AuditLog } from "@/lib/types";
import type { Dict } from "@/lib/i18n";
import { useDict } from "@/components/i18n-provider";
import { DataTable } from "@/components/data-table";

function buildColumns(dict: Dict): ColumnDef<AuditLog>[] {
  return [
    {
      accessorKey: "action",
      header: dict.auditLogs.colAction,
      cell: ({ row }) => (
        <span className="font-medium">{humanizeAction(row.original.action)}</span>
      ),
    },
    {
      id: "entity",
      header: dict.auditLogs.colEntity,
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
      header: dict.auditLogs.colIp,
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.ipAddress ?? EMPTY_VALUE}
        </span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: dict.auditLogs.colWhen,
      cell: ({ row }) => formatDate(row.original.createdAt, dict.common.dateLocale),
    },
  ];
}

export function AuditLogsTable({
  data,
  serverPaged = false,
}: {
  data: AuditLog[];
  serverPaged?: boolean;
}) {
  const dict = useDict();
  const columns = useMemo(() => buildColumns(dict), [dict]);
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder={dict.auditLogs.search}
      emptyMessage={dict.auditLogs.empty}
      serverPaged={serverPaged}
    />
  );
}
