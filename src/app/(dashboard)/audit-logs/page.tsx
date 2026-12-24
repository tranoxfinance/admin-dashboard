import { redirect } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { humanizeAction } from "@/lib/activity";
import { getSession } from "@/lib/admin-session";
import { getDict } from "@/lib/i18n/server";
import type { AuditLog, Paginated } from "@/lib/types";
import { InsightCard } from "@/components/insight-card";
import { BarList } from "@/components/charts/bar-list";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UrlTabs } from "@/components/url-tabs";
import { ServerPagination } from "@/components/server-pagination";
import { shortId } from "@/lib/format";
import {
  MAX_PAGE_SIZE,
  TOP_BREAKDOWN_ITEMS,
  hrefWith,
  paginationQuery,
  parsePage,
} from "@/lib/pagination";
import { AuditLogsTable } from "./audit-logs-table";
import { CHART_COLORS } from "@/lib/chart-colors";
import { PageHeader } from "@/components/page-header";

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string; view?: string; page?: string }>;
}) {
  const params = await searchParams;
  const session = await getSession();
  if (
    session?.role === "support" ||
    session?.role === "hr" ||
    session?.role === "social_media"
  ) {
    redirect("/");
  }
  const dict = await getDict();
  const page = parsePage(params.page);
  const sampleQuery = paginationQuery(1, MAX_PAGE_SIZE);
  const pageQuery = paginationQuery(page);
  if (params.userId) {
    sampleQuery.set("userId", params.userId);
    pageQuery.set("userId", params.userId);
  }
  const defaultTab = params.userId || params.page ? "logs" : "analytics";

  const [data, logs] = await Promise.all([
    adminApi<Paginated<AuditLog>>(`/admin/audit-logs?${sampleQuery.toString()}`),
    adminApi<Paginated<AuditLog>>(`/admin/audit-logs?${pageQuery.toString()}`),
  ]);

  const actionCounts = new Map<string, number>();
  for (const log of data.items) {
    actionCounts.set(log.action, (actionCounts.get(log.action) ?? 0) + 1);
  }
  const actionItems = [...actionCounts.entries()]
    .map(([action, value]) => ({ label: humanizeAction(action), value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, TOP_BREAKDOWN_ITEMS);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={dict.auditLogs.title}
        description={
          params.userId
            ? dict.auditLogs.subtitleForUser(
                data.total.toLocaleString(),
                shortId(params.userId),
              )
            : dict.auditLogs.subtitle(data.total.toLocaleString())
        }
      />

      <UrlTabs defaultValue={defaultTab}>
        <TabsList>
          <TabsTrigger value="analytics">{dict.common.analytics}</TabsTrigger>
          <TabsTrigger value="logs">{dict.auditLogs.tabLogs}</TabsTrigger>
        </TabsList>

        <TabsContent value="analytics">
          {actionItems.length > 0 ? (
            <InsightCard
              title={dict.auditLogs.mostFrequent}
              subtitle={dict.auditLogs.mostFrequentSubtitle(data.items.length)}
            >
              <BarList items={actionItems} color={CHART_COLORS.navy} />
            </InsightCard>
          ) : (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
              {dict.auditLogs.noEvents}
            </div>
          )}
        </TabsContent>

        <TabsContent value="logs" className="flex flex-col gap-4">
          <AuditLogsTable data={logs.items} serverPaged />
          <ServerPagination
            dict={dict}
            page={page}
            total={logs.total}
            hrefFor={(target) =>
              hrefWith("/audit-logs", { ...params, view: "logs" }, { page: target })
            }
          />
        </TabsContent>
      </UrlTabs>
    </div>
  );
}
