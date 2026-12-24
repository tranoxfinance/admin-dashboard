import type { Dict } from "@/lib/i18n";

export interface StatusGroup {
  key: string;
  label: string;
  statuses: string[];
}

export function buildStatusGroups(dict: Dict): StatusGroup[] {
  const t = dict.transactions;
  return [
    { key: "completed", label: t.statusCompleted, statuses: ["completed"] },
    {
      key: "inProgress",
      label: t.statusInProgress,
      statuses: ["pending", "processing"],
    },
    { key: "held", label: t.statusOnHold, statuses: ["on_hold"] },
    { key: "failed", label: t.statusFailed, statuses: ["failed"] },
    { key: "cancelled", label: t.statusCancelled, statuses: ["cancelled"] },
    { key: "reversed", label: t.statusReversed, statuses: ["reversed"] },
  ];
}

const ERROR_CODE = /^[A-Z][A-Z0-9_]+$/;

function humanizeCode(code: string): string {
  const words = code.toLowerCase().split("_").join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function describeFailure(dict: Dict, reason: string): string {
  if (!ERROR_CODE.test(reason)) {
    return reason;
  }
  return dict.transactions.failureReasons[reason] ?? humanizeCode(reason);
}
