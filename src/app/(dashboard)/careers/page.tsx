import Link from "next/link";
import { redirect } from "next/navigation";
import { Briefcase, FileText, Inbox, Users } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/admin-session";
import { getDict } from "@/lib/i18n/server";
import type { JobApplicationRow, JobOpeningRow, Paginated } from "@/lib/types";
import { StatCard } from "@/components/overview/stat-card";
import { Button } from "@/components/ui/button";
import { JobsTable } from "./jobs-table";
import { JobDialog } from "./job-dialog";
import { CHART_COLORS } from "@/lib/chart-colors";
import { PageHeader } from "@/components/page-header";
import { MAX_PAGE_SIZE, paginationQuery } from "@/lib/pagination";

export default async function CareersPage() {
  const session = await getSession();
  const role = session?.role;
  if (!role || !["super_admin", "admin", "viewer", "hr"].includes(role)) {
    redirect("/");
  }
  const canManage = role === "super_admin" || role === "hr";
  const dict = await getDict();
  const [jobsPage, applicationsPage] = await Promise.all([
    adminApi<Paginated<JobOpeningRow>>(`/admin/careers/jobs?${paginationQuery(1, MAX_PAGE_SIZE).toString()}`),
    adminApi<Paginated<JobApplicationRow>>(
      `/admin/careers/applications?${paginationQuery(1, MAX_PAGE_SIZE).toString()}`,
    ),
  ]);
  const jobs = jobsPage.items;
  const applications = applicationsPage.items;

  const openJobs = jobs.filter((job) => job.status === "open").length;
  const pendingApplications = applications.filter(
    (application) => application.status === "submitted",
  ).length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={dict.careers.title}
        description={dict.careers.subtitle(openJobs, pendingApplications)}
        actions={
          <>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/careers/applications" />}
              >
                <Inbox className="size-3.5" />
                {dict.careers.viewApplications}
              </Button>
              {canManage ? <JobDialog /> : null}
            </div>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={Briefcase}
          label={dict.careers.statOpenRoles}
          value={openJobs.toLocaleString()}
          color={CHART_COLORS.blue}
        />
        <StatCard
          icon={Users}
          label={dict.careers.statApplications}
          value={applicationsPage.total.toLocaleString()}
          color={CHART_COLORS.navy}
        />
        <StatCard
          icon={FileText}
          label={dict.careers.statPendingReview}
          value={pendingApplications.toLocaleString()}
          color={CHART_COLORS.gold}
        />
      </div>

      <JobsTable data={jobs} canManage={canManage} />
    </div>
  );
}
