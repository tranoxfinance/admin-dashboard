import { redirect } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/admin-session";
import { getDict } from "@/lib/i18n/server";
import type { AdminLogRow, Paginated } from "@/lib/types";
import { AdminLogsTable } from "./admin-logs-table";
import { PageHeader } from "@/components/page-header";
import { ServerPagination } from "@/components/server-pagination";
import { hrefWith, paginationQuery, parsePage } from "@/lib/pagination";

export default async function AdminLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await getSession();
  if (session?.role !== "super_admin" && session?.role !== "hr") {
    redirect("/");
  }
  const dict = await getDict();
  const page = parsePage((await searchParams).page);
  const data = await adminApi<Paginated<AdminLogRow>>(
    `/admin/admin-logs?${paginationQuery(page).toString()}`,
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={dict.adminLogs.title}
        description={dict.adminLogs.subtitle(data.total.toLocaleString())}
      />

      <div className="flex flex-col gap-4">
        <AdminLogsTable data={data.items} serverPaged />
        <ServerPagination
          dict={dict}
          page={page}
          total={data.total}
          hrefFor={(target) => hrefWith("/admin-logs", {}, { page: target })}
        />
      </div>
    </div>
  );
}
