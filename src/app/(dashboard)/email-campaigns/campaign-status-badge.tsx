import type { EmailCampaignStatus } from "@/lib/types";
import type { Dict } from "@/lib/i18n";
import { Badge } from "@/components/ui/badge";

const STATUS_VARIANT: Record<
  EmailCampaignStatus,
  "success" | "destructive" | "info" | "warning" | "outline"
> = {
  scheduled: "warning",
  queued: "outline",
  sending: "info",
  sent: "success",
  failed: "destructive",
  cancelled: "outline",
};

export function campaignStatusLabel(
  dict: Dict,
  status: EmailCampaignStatus,
): string {
  const t = dict.emailCampaigns;
  const labels: Record<EmailCampaignStatus, string> = {
    scheduled: t.statusScheduled,
    queued: t.statusQueued,
    sending: t.statusSending,
    sent: t.statusSent,
    failed: t.statusFailed,
    cancelled: t.statusCancelled,
  };
  return labels[status];
}

export function CampaignStatusBadge({
  dict,
  status,
}: {
  dict: Dict;
  status: EmailCampaignStatus;
}) {
  return (
    <Badge variant={STATUS_VARIANT[status]}>
      {campaignStatusLabel(dict, status)}
    </Badge>
  );
}
