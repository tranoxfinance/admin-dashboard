"use client";

import { Power } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useTransition } from "react";
import { toast } from "sonner";
import { setUserActiveAction } from "@/actions/admin";
import { describeApiError } from "@/lib/i18n";
import { useDict } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";

export function UserStatusToggle({
  userId,
  isActive,
  compact = false,
}: {
  userId: string;
  isActive: boolean;
  compact?: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const dict = useDict();

  function toggle(): Promise<boolean> {
    return new Promise((resolve) => {
      startTransition(async () => {
        const result = await setUserActiveAction(userId, !isActive);
        if (result.ok) {
          toast.success(
            isActive ? dict.users.userDeactivated : dict.users.userActivated,
          );
        } else {
          toast.error(describeApiError(dict, result.error));
        }
        resolve(result.ok);
      });
    });
  }

  const label = isActive ? dict.users.deactivate : dict.users.activate;
  const button = (
    <Button
      size={compact ? "icon-sm" : "sm"}
      variant={isActive ? "destructive" : "outline"}
      disabled={isPending}
      aria-label={label}
      title={compact ? label : undefined}
      onClick={isActive ? undefined : () => void toggle()}
    >
      {compact ? <Power /> : label}
    </Button>
  );

  if (!isActive) {
    return button;
  }

  return (
    <ConfirmDialog
      trigger={button}
      title={dict.users.deactivateConfirmTitle}
      description={dict.users.deactivateConfirmDescription}
      confirmLabel={dict.users.deactivate}
      destructive
      onConfirm={toggle}
    />
  );
}
