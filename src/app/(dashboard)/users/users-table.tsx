"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { EMPTY_VALUE, formatDate } from "@/lib/format";
import type { AdminUserRow } from "@/lib/types";
import type { Dict } from "@/lib/i18n";
import {
  USER_STATUS_KEYS,
  userStatusKey,
  userStatusLabel,
} from "@/lib/user-status";
import { useDict } from "@/components/i18n-provider";
import { KYC_TIERS } from "@/lib/chart-colors";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/data-table";
import { TableSearch } from "@/components/table-search";
import { ALL_FILTER, UrlFilterSelect } from "@/components/url-filter-select";
import { UserStatusBadge } from "@/components/user-status-badge";
import { UserNotifyDialog } from "./user-notify-dialog";
import { UserRestrictDialog } from "./user-restrict-dialog";
import { UserStatusToggle } from "./user-status-toggle";

function buildColumns(
  dict: Dict,
  canManage: boolean,
): ColumnDef<AdminUserRow>[] {
  const columns: ColumnDef<AdminUserRow>[] = [
    {
      id: "customer",
      header: dict.users.colCustomer,
      cell: ({ row }) => {
        const user = row.original;
        const name = [user.firstName, user.lastName].filter(Boolean).join(" ");
        return (
          <div className="flex min-w-0 flex-col">
            <Link
              href={`/users/${user.id}`}
              className="truncate font-medium text-primary hover:underline"
            >
              {name || user.phone}
            </Link>
            <span className="truncate text-xs text-muted-foreground">
              {[user.phone, user.email].filter(Boolean).join(" · ")}
            </span>
          </div>
        );
      },
    },
    {
      id: "country",
      header: dict.users.colCountry,
      cell: ({ row }) =>
        dict.markets[row.original.country] ?? row.original.country,
    },
    {
      id: "kycTier",
      header: dict.users.colKycTier,
      cell: ({ row }) => (
        <Badge variant="outline">{dict.users.tier(row.original.kycTier)}</Badge>
      ),
    },
    {
      id: "status",
      header: dict.common.status,
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex flex-col gap-0.5">
            <UserStatusBadge dict={dict} user={user} />
            {userStatusKey(user) === "closed" && user.retentionPurgeAt ? (
              <span className="text-xs text-muted-foreground">
                {dict.users.retainedUntil(
                  formatDate(user.retentionPurgeAt, dict.common.dateLocale),
                )}
              </span>
            ) : null}
          </div>
        );
      },
    },
    {
      id: "createdAt",
      header: dict.users.colJoined,
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {row.original.createdAt
            ? formatDate(row.original.createdAt, dict.common.dateLocale)
            : EMPTY_VALUE}
        </span>
      ),
    },
  ];
  if (canManage) {
    columns.push({
      id: "actions",
      header: () => <div className="text-right">{dict.common.actions}</div>,
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-2">
          <UserNotifyDialog userId={row.original.id} compact />
          {row.original.restrictionLevel === null ? (
            <UserRestrictDialog userId={row.original.id} compact />
          ) : null}
          <UserStatusToggle
            userId={row.original.id}
            isActive={row.original.isActive}
            compact
          />
        </div>
      ),
    });
  }
  return columns;
}

export function UsersTable({
  data,
  canManage,
  filtered,
}: {
  data: AdminUserRow[];
  canManage: boolean;
  filtered: boolean;
}) {
  const dict = useDict();
  const columns = useMemo(() => buildColumns(dict, canManage), [dict, canManage]);
  return (
    <DataTable
      columns={columns}
      data={data}
      serverPaged
      emptyMessage={filtered ? dict.users.emptyFiltered : dict.users.empty}
      toolbar={
        <>
          <TableSearch placeholder={dict.users.search} />
          <UrlFilterSelect
            paramName="tier"
            label={dict.users.colKycTier}
            options={[
              { value: ALL_FILTER, label: dict.users.allTiers },
              ...KYC_TIERS.map((tier) => ({
                value: String(tier),
                label: dict.users.tier(tier),
              })),
            ]}
          />
          <UrlFilterSelect
            paramName="status"
            label={dict.common.status}
            options={[
              { value: ALL_FILTER, label: dict.common.allStatuses },
              ...USER_STATUS_KEYS.map((key) => ({
                value: key,
                label: userStatusLabel(dict, key),
              })),
            ]}
          />
        </>
      }
    />
  );
}
