import { redirect } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/admin-session";
import { getDict } from "@/lib/i18n/server";
import type { JobApplicationRow, JobOpeningRow, Paginated } from "@/lib/types";
import { ApplicationsTable } from "./applications-table";
import { PageHeader } from "@/components/page-header";
import { MAX_PAGE_SIZE, paginationQuery } from "@/lib/pagination";

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ jobId?: string; status?: string }>;
}) {
  const session = await getSession();
  const role = session?.role;
  if (!role || !["super_admin", "admin", "viewer", "hr"].includes(role)) {
    redirect("/");
  }
  const canManage = role === "super_admin" || role === "hr";
  const params = await searchParams;
  const dict = await getDict();
  const query = paginationQuery(1, MAX_PAGE_SIZE);
  if (params.jobId) query.set("jobId", params.jobId);
  if (params.status) query.set("status", params.status);

  const [applicationsPage, jobsPage] = await Promise.all([
    adminApi<Paginated<JobApplicationRow>>(
      `/admin/careers/applications?${query.toString()}`,
    ),
    adminApi<Paginated<JobOpeningRow>>(`/admin/careers/jobs?${paginationQuery(1, MAX_PAGE_SIZE).toString()}`),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={dict.careers.applicationsTitle}
        description={dict.careers.applicationsSubtitle(applicationsPage.total)}
      />

      <ApplicationsTable
        data={applicationsPage.items}
        jobs={jobsPage.items.map((job) => ({ id: job.id, title: job.title }))}
        activeJobId={params.jobId}
        activeStatus={params.status}
        canManage={canManage}
      />
    </div>
  );
}
