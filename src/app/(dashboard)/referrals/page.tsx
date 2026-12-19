import { redirect } from "next/navigation";
import { adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/admin-session";
import { getDict } from "@/lib/i18n/server";
import { PAGE_SIZE } from "@/lib/pagination";
import type { Paginated, ReferralRow, ReferralSettings } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { ServerPagination } from "@/components/server-pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReferralSettingsForm } from "./referral-settings-form";
import { ReferralsTable } from "./referrals-table";

export default async function ReferralsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await getSession();
  const role = session?.role;
  if (role !== "super_admin" && role !== "admin" && role !== "viewer") {
    redirect("/");
  }
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const dict = await getDict();
  const [settings, { items, total }] = await Promise.all([
    adminApi<ReferralSettings>("/admin/referrals/settings"),
    adminApi<Paginated<ReferralRow>>(
      `/admin/referrals?page=${page}&limit=${PAGE_SIZE}`,
    ),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={dict.referrals.title}
        description={dict.referrals.subtitle}
      />
      <ReferralSettingsForm settings={settings} canEdit={role !== "viewer"} />
      <Card>
        <CardHeader>
          <CardTitle>{dict.referrals.listTitle}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <ReferralsTable data={items} />
          <ServerPagination
            dict={dict}
            page={page}
            pageCount={pageCount}
            hrefFor={(target) => `/referrals?page=${target}`}
          />
        </CardContent>
      </Card>
    </div>
  );
}
