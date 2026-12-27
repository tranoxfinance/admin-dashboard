"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { markFeedbackReadAction } from "@/actions/admin";
import { describeApiError } from "@/lib/i18n";
import { useDict } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";

export function MarkFeedbackReadButton({ id }: { id: string }) {
  const dict = useDict();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function markRead() {
    startTransition(async () => {
      const result = await markFeedbackReadAction(id);
      if (result.ok) {
        toast.success(dict.feedback.markedRead);
        router.refresh();
      } else {
        toast.error(describeApiError(dict, result.error));
      }
    });
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      onClick={markRead}
      disabled={isPending}
    >
      <Check className="size-4" />
      {dict.feedback.markRead}
    </Button>
  );
}
