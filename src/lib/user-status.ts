import type { Dict } from "@/lib/i18n";

export type UserStatusKey =
  | "suspended"
  | "restricted"
  | "locked"
  | "active"
  | "closed"
  | "inactive";

export const USER_STATUS_KEYS: UserStatusKey[] = [
  "active",
  "inactive",
  "locked",
  "restricted",
  "suspended",
  "closed",
];

export interface UserStatusSource {
  restrictionLevel: "restricted" | "suspended" | null;
  isLocked: boolean;
  isActive: boolean;
  closedAt: string | null;
}

export function userStatusKey(user: UserStatusSource): UserStatusKey {
  if (user.restrictionLevel) return user.restrictionLevel;
  if (user.isLocked) return "locked";
  if (user.isActive) return "active";
  if (user.closedAt) return "closed";
  return "inactive";
}

export function userStatusLabel(dict: Dict, key: UserStatusKey): string {
  const labels: Record<UserStatusKey, string> = {
    suspended: dict.users.statusSuspended,
    restricted: dict.users.statusRestricted,
    locked: dict.users.statusLocked,
    active: dict.users.statusActive,
    closed: dict.users.statusClosed,
    inactive: dict.users.statusInactive,
  };
  return labels[key];
}

export const USER_STATUS_BADGE = {
  suspended: "destructive",
  restricted: "warning",
  locked: "destructive",
  active: "success",
  closed: "outline",
  inactive: "outline",
} as const satisfies Record<UserStatusKey, string>;
