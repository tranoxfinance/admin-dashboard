import { ShieldAlert, ShieldCheck, ShieldOff } from "lucide-react";
import { redirect } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/admin-session";
import { getDict } from "@/lib/i18n/server";
import type { AmlFlag } from "@/lib/types";
import { InsightCard } from "@/components/insight-card";
import { StatCard } from "@/components/overview/stat-card";
import { DonutStatCard } from "@/components/overview/donut-stat-card";
import { BarList } from "@/components/charts/bar-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AmlFlagsTable } from "./aml-flags-table";
import { CHART_COLORS } from "@/lib/chart-colors";
import { PageHeader } from "@/components/page-header";
import { TOP_BREAKDOWN_ITEMS } from "@/lib/pagination";

export default async function AmlFlagsPage() {
  const dict = await getDict();
  const session = await getSession();
  if (
    session?.role === "support" ||
    session?.role === "hr" ||
    session?.role === "social_media"
  ) {
    redirect("/");
  }
  const canManage = session?.role !== "viewer";
  const flags = await adminApi<AmlFlag[]>("/admin/aml-flags");

  const statusMeta = [
    {
      status: "open",
      label: dict.amlFlags.statusOpen,
      color: CHART_COLORS.danger,
      icon: ShieldAlert,
    },
    {
      status: "reviewed",
      label: dict.amlFlags.statusReviewed,
      color: CHART_COLORS.green,
      icon: ShieldCheck,
    },
    {
      status: "dismissed",
      label: dict.amlFlags.statusDismissed,
      color: CHART_COLORS.muted,
      icon: ShieldOff,
    },
  ] as const;

  const countByStatus = (status: AmlFlag["status"]) =>
    flags.filter((flag) => flag.status === status).length;

  const statusSegments = statusMeta
    .map((meta) => ({
      label: meta.label,
      value: countByStatus(meta.status),
      color: meta.color,
    }))
    .filter((segment) => segment.value > 0);

  const reasonCounts = new Map<string, number>();
  for (const flag of flags) {
    reasonCounts.set(flag.reason, (reasonCounts.get(flag.reason) ?? 0) + 1);
  }
  const reasonItems = [...reasonCounts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, TOP_BREAKDOWN_ITEMS);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={dict.amlFlags.title}
        description={dict.amlFlags.subtitle(
          flags.length,
          countByStatus("open"),
        )}
      />

      <Tabs defaultValue="analytics">
        <TabsList>
          <TabsTrigger value="analytics">{dict.common.analytics}</TabsTrigger>
          <TabsTrigger value="flags">{dict.amlFlags.tabFlags}</TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {statusMeta.map((meta) => (
              <StatCard
                key={meta.status}
                icon={meta.icon}
                label={meta.label}
                value={countByStatus(meta.status).toLocaleString()}
                color={meta.color}
              />
            ))}
          </div>

          {flags.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <InsightCard
                title={dict.amlFlags.reviewPipeline}
                subtitle={dict.amlFlags.reviewPipelineSubtitle}
              >
                <DonutStatCard
                  segments={statusSegments}
                  centerLabel={dict.amlFlags.totalFlags}
                />
              </InsightCard>
              <InsightCard
                title={dict.amlFlags.topReasons}
                subtitle={dict.amlFlags.topReasonsSubtitle}
                className="lg:col-span-2"
              >
                <BarList items={reasonItems} color={CHART_COLORS.danger} />
              </InsightCard>
            </div>
          ) : null}
        </TabsContent>

        <TabsContent value="flags">
          <AmlFlagsTable data={flags} canManage={canManage} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
