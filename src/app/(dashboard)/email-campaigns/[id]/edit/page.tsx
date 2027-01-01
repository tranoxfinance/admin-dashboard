import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminApiError, adminApi } from "@/lib/admin-api";
import { getSession } from "@/lib/admin-session";
import { getDict } from "@/lib/i18n/server";
import type { EmailCampaignDetail } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { CampaignComposer } from "../../campaign-composer";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditEmailCampaignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) {
    notFound();
  }
  const session = await getSession();
  const role = session?.role;
  if (role !== "super_admin" && role !== "admin") {
    redirect(`/email-campaigns/${id}`);
  }
  const dict = await getDict();
  const t = dict.emailCampaigns;

  let detail: EmailCampaignDetail;
  try {
    detail = await adminApi<EmailCampaignDetail>(
      `/admin/email-campaigns/${id}`,
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }
  if (detail.campaign.status !== "scheduled") {
    redirect(`/email-campaigns/${id}`);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit -ml-2 text-muted-foreground"
          nativeButton={false}
          render={<Link href={`/email-campaigns/${id}`} />}
        >
          <ArrowLeft className="size-3.5" />
          {detail.campaign.subject}
        </Button>
        <PageHeader title={t.editTitle} description={t.editSubtitle} />
      </div>
      <CampaignComposer canSend editing={detail.campaign} />
    </div>
  );
}
