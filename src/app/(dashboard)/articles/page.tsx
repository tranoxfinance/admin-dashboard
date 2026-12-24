import Link from "next/link";
import { redirect } from "next/navigation";
import { PenSquare } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/admin-session";
import { getDict } from "@/lib/i18n/server";
import type { ArticleRow, Paginated } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ArticlesTable } from "./articles-table";
import { PageHeader } from "@/components/page-header";
import { MAX_PAGE_SIZE, paginationQuery } from "@/lib/pagination";

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await getSession();
  const role = session?.role;
  if (
    !role ||
    !["super_admin", "admin", "viewer", "social_media"].includes(role)
  ) {
    redirect("/");
  }
  const canManage = role === "super_admin" || role === "social_media";
  const dict = await getDict();
  const params = await searchParams;
  const status =
    params.status && params.status !== "all" ? params.status : undefined;

  const [articlesPage, allCount, publishedCount] = await Promise.all([
    adminApi<Paginated<ArticleRow>>(
      `/admin/articles?${paginationQuery(1, MAX_PAGE_SIZE).toString()}${status ? `&status=${status}` : ""}`,
    ),
    adminApi<Paginated<ArticleRow>>(`/admin/articles?${paginationQuery(1, 1).toString()}`),
    adminApi<Paginated<ArticleRow>>(
      `/admin/articles?${paginationQuery(1, 1).toString()}&status=published`,
    ),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={dict.articles.title}
        description={dict.articles.subtitle(
          allCount.total,
          publishedCount.total,
        )}
        actions={
          <>
            {canManage ? (
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href="/articles/new" />}
              >
                <PenSquare className="size-3.5" />
                {dict.articles.newArticle}
              </Button>
            ) : null}
          </>
        }
      />

      <ArticlesTable data={articlesPage.items} activeStatus={params.status} />
    </div>
  );
}
