"use client";

import { toast } from "sonner";
import { sendEmailCampaignNowAction } from "@/actions/admin";
import { describeApiError } from "@/lib/i18n";
import { useDict } from "@/components/i18n-provider";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";

export function SendNowButton({
  campaignId,
  recipients,
}: {
  campaignId: string;
  recipients: string;
}) {
  const dict = useDict();
  const t = dict.emailCampaigns;

  async function handleSend(): Promise<boolean> {
    const result = await sendEmailCampaignNowAction(campaignId);
    if (result.ok) {
      toast.success(t.sendNowToast);
      return true;
    }
    toast.error(describeApiError(dict, result.error));
    return false;
  }

  return (
    <ConfirmDialog
      trigger={<Button>{t.sendNowCampaign}</Button>}
      title={t.sendNowConfirmTitle(recipients)}
      description={t.sendNowConfirmDescription}
      confirmLabel={t.sendNowCampaign}
      pendingLabel={t.sending}
      destructive
      onConfirm={handleSend}
    />
  );
}
