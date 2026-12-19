import { buildRevenueChart, formatDay, formatK } from '@/features/admin/dashboard/chart';
import type { StatsDay } from '@/features/admin/dashboard/schemas';

export function RevenueChart({ days }: { days: StatsDay[] }) {
  const chart = buildRevenueChart(days);
  const first = days[0];
  const last = days[days.length - 1];
  const summary =
    first && last
      ? `Courbe du chiffre d’affaires par jour : de ${formatK(first.revenueCents)} à ${formatK(last.revenueCents)} sur ${days.length} jours${
          chart.peak ? `, avec un pic à ${formatK(chart.peak.revenueCents)}` : ''
        }.`
      : 'Courbe du chiffre d’affaires par jour.';

  return (
    <figure className="p-5" aria-labelledby="revenue-chart-title">
      <figcaption id="revenue-chart-title" className="sr-only">
        Chiffre d’affaires par jour sur {days.length} jours
      </figcaption>
      <svg viewBox="0 0 720 240" className="h-auto w-full" role="img" aria-label={summary}>
        {chart.ticks.map((tick) => (
          <g key={tick.label}>
            <line
              x1="40"
              x2="690"
              y1={tick.y}
              y2={tick.y}
              className="stroke-line"
              strokeWidth="1"
            />
            <text x="32" y={tick.y + 4} textAnchor="end" className="fill-muted text-[11px]">
              {tick.label}
            </text>
          </g>
        ))}
        {chart.area ? <polygon points={chart.area} className="fill-accent/10" /> : null}
        {chart.line ? (
          <polyline
            points={chart.line}
            className="fill-none stroke-accent"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        ) : null}
        {chart.peak ? (
          <g>
            <circle
              cx={chart.peak.x}
              cy={chart.peak.y}
              r="5"
              className="fill-accent stroke-white"
              strokeWidth="2"
            />
            <text
              x={chart.peak.x - 8}
              y={Math.max(chart.peak.y - 12, 12)}
              textAnchor="end"
              className="fill-ink text-[12px] font-bold"
            >
              Pic : {formatK(chart.peak.revenueCents)}
            </text>
          </g>
        ) : null}
        {chart.xLabels.map((label) => (
          <text
            key={label.x}
            x={label.x}
            y="226"
            textAnchor="middle"
            className="fill-muted text-[11px]"
          >
            {label.label}
          </text>
        ))}
      </svg>
      <details className="mt-3 text-sm">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-bold underline underline-offset-4">
          Voir les données sous forme de tableau
        </summary>
        <div className="mt-2 max-h-44 overflow-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th scope="col" className="py-1 pr-4">
                  Jour
                </th>
                <th scope="col" className="py-1">
                  CA
                </th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((day) => (
                <tr key={day.date} className="border-t border-line">
                  <th scope="row" className="py-1 pr-4 font-medium">
                    {formatDay(day.date)}
                  </th>
                  <td className="py-1">{formatK(day.revenueCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
