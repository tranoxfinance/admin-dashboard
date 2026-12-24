import { cn } from "@/lib/utils";

export const FULL_PERCENT = 100;

export function coveragePercent(held: number, owed: number): number {
  if (owed <= 0) {
    return FULL_PERCENT;
  }
  return Math.round((held / owed) * FULL_PERCENT);
}

export function CoverageMeter({
  label,
  percent,
  healthy,
}: {
  label: string;
  percent: number;
  healthy: boolean;
}) {
  const width = Math.min(FULL_PERCENT, Math.max(0, percent));
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span
          className={cn(
            "font-semibold tabular-nums",
            healthy ? "text-success" : "text-destructive",
          )}
        >
          {percent}%
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={FULL_PERCENT}
        aria-valuenow={width}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full transition-all",
            healthy ? "bg-success" : "bg-destructive",
          )}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}
