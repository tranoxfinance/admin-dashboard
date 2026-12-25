"use client";

import { toast } from "sonner";
import { cancelEmailCampaignAction } from "@/actions/admin";
import { describeApiError } from "@/lib/i18n";
import { useDict } from "@/components/i18n-provider";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";

export function CancelCampaignButton({ campaignId }: { campaignId: string }) {
  const dict = useDict();
  const t = dict.emailCampaigns;

  async function handleCancel(): Promise<boolean> {
    const result = await cancelEmailCampaignAction(campaignId);
    if (result.ok) {
      toast.success(t.cancelledToast);
      return true;
    }
    toast.error(describeApiError(dict, result.error));
    return false;
  }

  return (
    <ConfirmDialog
      trigger={<Button variant="destructive">{t.cancelCampaign}</Button>}
      title={t.cancelConfirmTitle}
      description={t.cancelConfirmDescription}
      confirmLabel={t.cancelCampaign}
      destructive
      onConfirm={handleCancel}
    />
  );
}
