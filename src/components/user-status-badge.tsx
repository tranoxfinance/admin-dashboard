import type { Dict } from "@/lib/i18n";
import { Badge } from "@/components/ui/badge";
import {
  USER_STATUS_BADGE,
  type UserStatusSource,
  userStatusKey,
  userStatusLabel,
} from "@/lib/user-status";

export function UserStatusBadge({
  dict,
  user,
}: {
  dict: Dict;
  user: UserStatusSource;
}) {
  const key = userStatusKey(user);
  return (
    <Badge variant={USER_STATUS_BADGE[key]}>{userStatusLabel(dict, key)}</Badge>
  );
}
