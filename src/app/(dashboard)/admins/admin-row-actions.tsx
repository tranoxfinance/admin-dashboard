"use client";

import { Power } from "lucide-react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useTransition } from "react";
import { toast } from "sonner";
import { updateAdminAction } from "@/actions/admin";
import { describeApiError } from "@/lib/i18n";
import { useDict } from "@/components/i18n-provider";
import type { AdminAccountRow } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROLE_VALUES: AdminAccountRow["role"][] = [
  "super_admin",
  "admin",
  "hr",
  "support",
  "social_media",
  "viewer",
];

const HR_ROLE_VALUES: AdminAccountRow["role"][] = [
  "support",
  "social_media",
  "viewer",
];

export function AdminRowActions({
  admin,
  currentRole,
}: {
  admin: AdminAccountRow;
  currentRole: AdminAccountRow["role"];
}) {
  const [isPending, startTransition] = useTransition();
  const dict = useDict();
  const isHr = currentRole === "hr";
  const roleOptions = isHr ? HR_ROLE_VALUES : ROLE_VALUES;

  function update(changes: {
    role?: AdminAccountRow["role"];
    isActive?: boolean;
  }): Promise<boolean> {
    return new Promise((resolve) => {
      startTransition(async () => {
        const result = await updateAdminAction(admin.id, changes);
        if (result.ok) {
          toast.success(dict.admins.updatedToast);
        } else {
          toast.error(describeApiError(dict, result.error));
        }
        resolve(result.ok);
      });
    });
  }

  if (isHr && !HR_ROLE_VALUES.includes(admin.role)) {
    return null;
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <Select
        value={admin.role}
        onValueChange={(value) => {
          if (value && value !== admin.role) {
            void update({ role: value as AdminAccountRow["role"] });
          }
        }}
      >
        <SelectTrigger className="h-8 w-36" disabled={isPending}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {roleOptions.map((role) => (
            <SelectItem key={role} value={role}>
              {dict.admins.roles[role]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {admin.isActive ? (
        <ConfirmDialog
          trigger={
            <Button
              size="icon-sm"
              variant="destructive"
              disabled={isPending}
              aria-label={dict.admins.deactivate}
              title={dict.admins.deactivate}
            >
              <Power />
            </Button>
          }
          title={dict.admins.deactivateConfirmTitle(admin.email)}
          description={dict.admins.deactivateConfirmDescription}
          confirmLabel={dict.admins.deactivate}
          destructive
          onConfirm={() => update({ isActive: false })}
        />
      ) : (
        <Button
          size="icon-sm"
          variant="outline"
          disabled={isPending}
          aria-label={dict.admins.activate}
          title={dict.admins.activate}
          onClick={() => void update({ isActive: true })}
        >
          <Power />
        </Button>
      )}
    </div>
  );
}
