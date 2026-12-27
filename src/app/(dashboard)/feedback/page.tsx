import { redirect } from "next/navigation";
import { Inbox, MessageSquareHeart, Star } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/admin-session";
import { CHART_COLORS } from "@/lib/chart-colors";
import { getDict } from "@/lib/i18n/server";
import { PAGE_SIZE, parsePage } from "@/lib/pagination";
import type { FeedbackRow, FeedbackSummary, Paginated } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { ServerPagination } from "@/components/server-pagination";
import { StatCard } from "@/components/overview/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FEEDBACK_CATEGORIES, FeedbackFilters } from "./feedback-filters";
import { FeedbackTable } from "./feedback-table";

const RATINGS = ["1", "2", "3", "4", "5"];

export default async function FeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    rating?: string;
    category?: string;
    status?: string;
  }>;
}) {
  const session = await getSession();
  const role = session?.role;
  if (
    role !== "super_admin" &&
    role !== "admin" &&
    role !== "support" &&
    role !== "viewer"
  ) {
    redirect("/");
  }
  const params = await searchParams;
  const page = parsePage(params.page);
  const query = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  const filters = new URLSearchParams();
  if (params.rating && RATINGS.includes(params.rating)) {
    filters.set("rating", params.rating);
  }
  if (
    params.category &&
    (FEEDBACK_CATEGORIES as readonly string[]).includes(params.category)
  ) {
    filters.set("category", params.category);
  }
  if (params.status === "unread") {
    filters.set("status", "unread");
  }
  for (const [key, value] of filters) {
    query.set(key, value);
  }
  const dict = await getDict();
  const t = dict.feedback;
  const [summary, { items, total }] = await Promise.all([
    adminApi<FeedbackSummary>("/admin/feedback/summary"),
    adminApi<Paginated<FeedbackRow>>(`/admin/feedback?${query}`),
  ]);
  const average =
    summary.averageRating === null
      ? t.noRatings
      : t.outOfFive(
          summary.averageRating.toLocaleString(dict.common.dateLocale, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          }),
        );
  const count = (value: number) => value.toLocaleString(dict.common.dateLocale);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t.title} description={t.subtitle} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={Star}
          label={t.averageRating}
          value={average}
          color={CHART_COLORS.gold}
        />
        <StatCard
          icon={MessageSquareHeart}
          label={t.total}
          value={count(summary.total)}
        />
        <StatCard
          icon={Inbox}
          label={t.unread}
          value={count(summary.unread)}
          color={CHART_COLORS.coral}
        />
      </div>
      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>{t.listTitle}</CardTitle>
          <div className="flex flex-wrap gap-2">
            <FeedbackFilters ratings={RATINGS} />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <FeedbackTable data={items} canMarkRead={role !== "viewer"} />
          <ServerPagination
            dict={dict}
            page={page}
            total={total}
            hrefFor={(target) => {
              const next = new URLSearchParams(filters);
              next.set("page", String(target));
              return `/feedback?${next}`;
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
