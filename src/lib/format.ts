export const EMPTY_VALUE = "—";
export const SHORT_ID_LENGTH = 8;
export const USER_AGENT_PREVIEW_LENGTH = 40;
export const VOLUME_SEPARATOR = " · ";
export const DISPLAY_TIME_ZONE = "Africa/Lagos";
export const DISPLAY_TIME_ZONE_OFFSET = "+01:00";
export const CALENDAR_DAY_TIME_ZONE = "UTC";

export function shortId(id: string | null | undefined): string {
  return id ? id.slice(0, SHORT_ID_LENGTH) : EMPTY_VALUE;
}

export function formatCurrency(amount: string, currency: string): string {
  const value = Number(amount);
  if (currency === "XOF") {
    return `CFA ${new Intl.NumberFormat("fr-CI", {
      maximumFractionDigits: 0,
    }).format(value)}`;
  }
  return `₦${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)}`;
}

export function formatDate(value: string, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: DISPLAY_TIME_ZONE,
    timeZoneName: "short",
  }).format(new Date(value));
}

export function formatVolumeSummary(
  totals: { currency: string; volume: string }[],
  emptyText = "No volume",
): string {
  if (!totals.length) {
    return emptyText;
  }
  return totals
    .map((entry) => formatCurrency(entry.volume, entry.currency))
    .join(VOLUME_SEPARATOR);
}

const BROWSERS: [RegExp, string][] = [
  [/Edg\//, "Edge"],
  [/OPR\//, "Opera"],
  [/SamsungBrowser\//, "Samsung Internet"],
  [/Chrome\//, "Chrome"],
  [/Firefox\//, "Firefox"],
  [/Safari\//, "Safari"],
  [/okhttp|Dart\//, "App"],
];

const SYSTEMS: [RegExp, string][] = [
  [/Android/, "Android"],
  [/iPhone|iPad|iOS/, "iOS"],
  [/Windows/, "Windows"],
  [/Mac OS X|Macintosh/, "macOS"],
  [/Linux/, "Linux"],
];

export function summarizeUserAgent(userAgent: string | null): string | null {
  if (!userAgent) return null;
  const browser = BROWSERS.find(([pattern]) => pattern.test(userAgent))?.[1];
  const system = SYSTEMS.find(([pattern]) => pattern.test(userAgent))?.[1];
  if (!browser && !system) return userAgent.slice(0, USER_AGENT_PREVIEW_LENGTH);
  return [browser, system].filter(Boolean).join(" · ");
}
