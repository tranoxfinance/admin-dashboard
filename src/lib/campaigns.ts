import { DISPLAY_TIME_ZONE, DISPLAY_TIME_ZONE_OFFSET } from "./format";

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export const CAMPAIGN_SCHEDULE_MIN_LEAD_MS = 5 * MINUTE_MS;
export const CAMPAIGN_SCHEDULE_MAX_LEAD_MS = 29 * DAY_MS;

export function scheduleInputValue(date: Date): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: DISPLAY_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function scheduleFromInput(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return null;
  }
  const date = new Date(`${value}:00${DISPLAY_TIME_ZONE_OFFSET}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isScheduleAllowed(date: Date, now = Date.now()): boolean {
  const lead = date.getTime() - now;
  return (
    lead >= CAMPAIGN_SCHEDULE_MIN_LEAD_MS &&
    lead <= CAMPAIGN_SCHEDULE_MAX_LEAD_MS
  );
}
