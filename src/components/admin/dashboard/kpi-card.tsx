import { TrendingDown, TrendingUp } from 'lucide-react';
import { formatPercent, sparklinePoints } from '@/features/admin/dashboard/metrics';

interface KpiCardProps {
  label: string;
  value: string;
  /** One value per day, for the small curve. Null for a figure with no history. */
  series: number[] | null;
  /** Change in percent against the previous period. Null hides the line. */
  delta: number | null;
}

export function KpiCard({ label, value, series, delta }: KpiCardProps) {
  const points = series ? sparklinePoints(series) : null;
  const tone =
    delta === null
      ? ''
      : delta > 0
        ? 'text-ok-ink'
        : delta < 0
          ? 'text-bad-ink'
          : 'text-neutral-ink';
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <p className="text-sm font-bold text-muted">{label}</p>
      <div className="mt-1 flex items-end justify-between gap-2">
        <p className="text-3xl font-extrabold">{value}</p>
        {points ? (
          <svg viewBox="0 0 80 24" className="h-6 w-20 shrink-0" fill="none" aria-hidden="true">
            <polyline
              points={points}
              className="stroke-ink"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : null}
      </div>
      {delta !== null ? (
        <p className={`mt-2 flex items-center gap-1 text-[13px] font-bold ${tone}`}>
          {delta < 0 ? (
            <TrendingDown aria-hidden="true" className="size-4" />
          ) : (
            <TrendingUp aria-hidden="true" className="size-4" />
          )}
          {formatPercent(delta)}
          <span className="font-medium text-muted"> vs période précédente</span>
        </p>
      ) : null}
    </div>
  );
}
