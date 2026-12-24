import { redirect } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/admin-session";
import { getDict } from "@/lib/i18n/server";
import type { EddSubmissionRow, Paginated } from "@/lib/types";
import { EddTable } from "./edd-table";
import { PageHeader } from "@/components/page-header";
import { MAX_PAGE_SIZE, paginationQuery } from "@/lib/pagination";

const STATUSES = ["pending", "approved", "rejected"];

export default async function EddPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await getSession();
  const role = session?.role;
  if (!role || !["super_admin", "admin", "support", "viewer"].includes(role)) {
    redirect("/");
  }
  const canDecide = role === "super_admin" || role === "admin";
  const params = await searchParams;
  const status =
    params.status && STATUSES.includes(params.status)
      ? params.status
      : undefined;
  const dict = await getDict();
  const query = paginationQuery(1, MAX_PAGE_SIZE);
  if (status) query.set("status", status);

  const [submissions, pending] = await Promise.all([
    adminApi<Paginated<EddSubmissionRow>>(`/admin/kyc/edd?${query.toString()}`),
    adminApi<Paginated<EddSubmissionRow>>(
      `/admin/kyc/edd?${paginationQuery(1, 1).toString()}&status=pending`,
    ),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={dict.edd.title}
        description={dict.edd.subtitle(pending.total)}
      />

      <EddTable
        data={submissions.items}
        activeStatus={status}
        canDecide={canDecide}
      />
    </div>
  );
}
