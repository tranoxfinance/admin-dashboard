"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/format";
import type { EmailCampaignRow } from "@/lib/types";
import type { Dict } from "@/lib/i18n";
import { useDict } from "@/components/i18n-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { CampaignStatusBadge } from "./campaign-status-badge";

function campaignSummary(row: EmailCampaignRow): string {
  const content = (row.versions.en ?? row.versions.fr)?.content;
  return (
    content?.headline ?? content?.preheader ?? content?.heroImage?.alt ?? ""
  );
}

function buildColumns(dict: Dict): ColumnDef<EmailCampaignRow>[] {
  const t = dict.emailCampaigns;
  return [
    {
      accessorKey: "subject",
      header: t.colSubject,
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.subject}</span>
          <span className="max-w-xs truncate text-xs text-muted-foreground">
            {campaignSummary(row.original)}
          </span>
        </div>
      ),
    },
    {
      id: "audience",
      header: t.colAudience,
      accessorFn: (row) =>
        `${row.locales.join(" ")} ${row.audienceCountry ?? ""}`,
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.locales.map((locale) => (
            <Badge key={locale} variant="outline">
              {locale === "fr" ? t.languageFr : t.languageEn}
            </Badge>
          ))}
          <Badge variant="outline">
            {row.original.audienceCountry === "NG"
              ? t.countryNg
              : row.original.audienceCountry === "CI"
                ? t.countryCi
                : t.countryAll}
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: "recipientCount",
      header: t.colRecipients,
      cell: ({ row }) => row.original.recipientCount.toLocaleString(),
    },
    {
      accessorKey: "sentCount",
      header: t.colDelivered,
      cell: ({ row }) => (
        <span className="tabular-nums">
          {row.original.sentCount.toLocaleString()}
          {row.original.failedCount ? (
            <span className="text-destructive">
              {" "}
              / {row.original.failedCount.toLocaleString()}
            </span>
          ) : null}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: t.colStatus,
      cell: ({ row }) => (
        <div className="flex flex-col items-start gap-1">
          <CampaignStatusBadge dict={dict} status={row.original.status} />
          {row.original.status === "scheduled" && row.original.scheduledAt ? (
            <span className="text-xs text-muted-foreground">
              {t.scheduledFor(
                formatDate(row.original.scheduledAt, dict.common.dateLocale),
              )}
            </span>
          ) : null}
        </div>
      ),
    },
    {
      accessorKey: "createdAt",
      header: t.colCreated,
      cell: ({ row }) =>
        formatDate(row.original.createdAt, dict.common.dateLocale),
    },
    {
      id: "view",
      header: "",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            render={<Link href={`/email-campaigns/${row.original.id}`} />}
            nativeButton={false}
            onClick={(event) => event.stopPropagation()}
          >
            {t.view}
          </Button>
        </div>
      ),
    },
  ];
}

export function CampaignsHistoryTable({ data }: { data: EmailCampaignRow[] }) {
  const dict = useDict();
  const router = useRouter();
  const columns = useMemo(() => buildColumns(dict), [dict]);
  return (
    <DataTable
      columns={columns}
      data={data}
      emptyMessage={dict.emailCampaigns.empty}
      onRowClick={(row) => router.push(`/email-campaigns/${row.id}`)}
      serverPaged
    />
  );
}
