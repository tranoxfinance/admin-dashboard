"use client";

import { AreaTrendChart } from "@/components/charts/area-trend-chart";
import { useDict } from "@/components/i18n-provider";
import type { RevenueDailyPoint } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { CHART_COLORS } from "@/lib/chart-colors";
import { CHART_HEIGHT } from "@/lib/charts";

const CURRENCY_COLORS: Record<string, string> = {
  NGN: CHART_COLORS.blue,
  XOF: CHART_COLORS.green,
};

function compactNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function VolumeTrendChart({ data }: { data: RevenueDailyPoint[] }) {
  const dict = useDict();
  const currencies = [...new Set(data.map((point) => point.currency))].sort();

  if (!currencies.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        {dict.common.noVolume}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      {currencies.map((currency) => {
        const color = CURRENCY_COLORS[currency] ?? CHART_COLORS.sky;
        const points = data
          .filter((point) => point.currency === currency)
          .map((point) => ({ date: point.date, value: Number(point.volume) }));
        return (
          <div key={currency} className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="text-sm font-semibold">{currency}</span>
            </div>
            <AreaTrendChart
              data={points}
              seriesLabel={dict.overview.volumeIn(currency)}
              color={color}
              height={CHART_HEIGHT.sm}
              formatValue={(value) => formatCurrency(String(value), currency)}
              formatTick={compactNumber}
            />
          </div>
        );
      })}
    </div>
  );
}
