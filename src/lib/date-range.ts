export function resolveDateRange(searchParams: {
  period?: string;
  from?: string;
  to?: string;
}) {
  if (searchParams.from || searchParams.to) {
    return {
      period: "custom",
      dateFrom: searchParams.from
        ? new Date(searchParams.from).toISOString()
        : undefined,
      dateTo: searchParams.to
        ? new Date(`${searchParams.to}T23:59:59.999Z`).toISOString()
        : undefined,
    };
  }
  const period = searchParams.period ?? "30d";
  if (period === "all") {
    return { period, dateFrom: undefined, dateTo: undefined };
  }
  const days = period === "7d" ? 7 : period === "90d" ? 90 : 30;
  const dateFrom = new Date(
    Date.now() - days * 24 * 60 * 60 * 1000,
  ).toISOString();
  return { period, dateFrom, dateTo: undefined };
}

const DAY_MS = 86_400_000;
const ISO_DATE_LENGTH = 10;

function dayKey(value: string | number): string {
  return new Date(value).toISOString().slice(0, ISO_DATE_LENGTH);
}

export function fillDailyGaps<T extends { date: string }>(
  points: T[],
  empty: (date: string) => T,
): T[] {
  if (points.length < 2) {
    return points;
  }
  const byDate = new Map(
    points.map((point) => [point.date.slice(0, ISO_DATE_LENGTH), point]),
  );
  const days = [...byDate.keys()].sort();
  const start = Date.parse(`${days[0]}T00:00:00Z`);
  const end = Date.parse(`${days[days.length - 1]}T00:00:00Z`);
  const filled: T[] = [];
  for (let time = start; time <= end; time += DAY_MS) {
    const key = dayKey(time);
    filled.push(byDate.get(key) ?? empty(key));
  }
  return filled;
}
