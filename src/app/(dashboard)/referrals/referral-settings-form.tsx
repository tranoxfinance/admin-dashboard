"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateReferralSettingsAction } from "@/actions/admin";
import { describeApiError } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import type { ReferralSettings } from "@/lib/types";
import { useDict } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const NGN_PATTERN = /^\d{1,9}(\.\d{1,2})?$/;
const XOF_PATTERN = /^\d{1,9}$/;

function plain(amount: string): string {
  return String(Number(amount));
}

export function ReferralSettingsForm({
  settings,
  canEdit,
}: {
  settings: ReferralSettings;
  canEdit: boolean;
}) {
  const dict = useDict();
  const t = dict.referrals;
  const [enabled, setEnabled] = useState(settings.enabled);
  const [rewardNgn, setRewardNgn] = useState(plain(settings.rewardNgn));
  const [rewardXof, setRewardXof] = useState(plain(settings.rewardXof));
  const [isPending, startTransition] = useTransition();

  const ngnValid = NGN_PATTERN.test(rewardNgn);
  const xofValid = XOF_PATTERN.test(rewardXof);

  function handleSave() {
    if (!ngnValid || !xofValid) {
      return;
    }
    startTransition(async () => {
      const result = await updateReferralSettingsAction({
        enabled,
        rewardNgn,
        rewardXof,
      });
      if (result.ok) {
        toast.success(t.saved);
      } else {
        toast.error(describeApiError(dict, result.error));
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.settingsTitle}</CardTitle>
        <p className="text-xs text-muted-foreground">
          {t.updatedAt}:{" "}
          {formatDate(settings.updatedAt, dict.common.dateLocale)}
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">{t.settingsHint}</p>
        <div>
          <Button
            type="button"
            size="sm"
            variant={enabled ? "default" : "outline"}
            disabled={!canEdit}
            onClick={() => setEnabled((prev) => !prev)}
          >
            {enabled ? t.rewardOn : t.rewardOff}
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="reward-ngn">{t.rewardNgn}</Label>
            <Input
              id="reward-ngn"
              inputMode="decimal"
              value={rewardNgn}
              disabled={!canEdit}
              onChange={(event) => setRewardNgn(event.target.value.trim())}
              aria-invalid={!ngnValid}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="reward-xof">{t.rewardXof}</Label>
            <Input
              id="reward-xof"
              inputMode="numeric"
              value={rewardXof}
              disabled={!canEdit}
              onChange={(event) => setRewardXof(event.target.value.trim())}
              aria-invalid={!xofValid}
            />
          </div>
        </div>
        {!ngnValid || !xofValid ? (
          <p className="text-xs text-destructive">{t.rewardInvalid}</p>
        ) : null}
        {canEdit ? (
          <div>
            <Button
              onClick={handleSave}
              disabled={isPending || !ngnValid || !xofValid}
            >
              {t.save}
            </Button>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">{t.readOnly}</p>
        )}
      </CardContent>
    </Card>
  );
}
