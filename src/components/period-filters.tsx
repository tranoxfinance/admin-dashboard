"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDict } from "@/components/i18n-provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Segmented, segmentClassName } from "@/components/segmented";

export function PeriodFilters({ period }: { period: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [from, setFrom] = useState(searchParams.get("from") ?? "");
  const [to, setTo] = useState(searchParams.get("to") ?? "");
  const dict = useDict();
  const presets = [
    { label: "7D", value: "7d" },
    { label: "30D", value: "30d" },
    { label: "90D", value: "90d" },
    { label: dict.periods.allTime, value: "all" },
  ];

  function applyPreset(value: string) {
    setFrom("");
    setTo("");
    router.push(`${pathname}?period=${value}`);
  }

  function applyCustomRange() {
    const params = new URLSearchParams();
    if (from) {
      params.set("from", from);
    }
    if (to) {
      params.set("to", to);
    }
    router.push(`${pathname}${params.size ? `?${params.toString()}` : ""}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Segmented>
        {presets.map((preset) => (
          <button
            key={preset.value}
            type="button"
            onClick={() => applyPreset(preset.value)}
            className={segmentClassName(period === preset.value)}
          >
            {preset.label}
          </button>
        ))}
      </Segmented>
      <div className="flex items-center gap-2 border-l pl-3">
        <Input
          type="date"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
          className="h-8 w-date-field"
        />
        <span className="text-sm text-muted-foreground">
          {dict.common.dateRangeTo}
        </span>
        <Input
          type="date"
          value={to}
          onChange={(event) => setTo(event.target.value)}
          className="h-8 w-date-field"
        />
        <Button size="sm" onClick={applyCustomRange}>
          {dict.common.apply}
        </Button>
      </div>
    </div>
  );
}
