import type { StatsDay } from './schemas';

const LEFT = 40;
const RIGHT = 690;
const TOP = 20;
const BOTTOM = 200;
const STEPS_K = [0.5, 1, 2, 3, 5, 10, 20, 30, 50, 100, 200, 300, 500, 1000];

export interface ChartPoint {
  x: number;
  y: number;
  date: string;
  revenueCents: number;
}

export interface RevenueChart {
  ticks: { y: number; label: string }[];
  points: ChartPoint[];
  line: string;
  area: string;
  peak: ChartPoint | null;
  xLabels: { x: number; label: string }[];
}

/** `8,6 k€`, `0 k€`. */
export function formatK(cents: number): string {
  return `${String(Math.round(cents / 10_000) / 10).replace('.', ',')} k€`;
}

const DAY_LABEL = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

/** `2026-11-18` → `18 nov.` */
export function formatDay(date: string): string {
  return DAY_LABEL.format(new Date(`${date}T00:00:00Z`));
}

const round = (value: number) => Number(value.toFixed(1));

/** Geometry of the 720×240 revenue curve: three even steps (0, 1/3, 2/3, full) up to a round maximum. */
export function buildRevenueChart(days: StatsDay[]): RevenueChart {
  const highest = days.reduce((max, day) => Math.max(max, day.revenueCents), 0);
  const stepK =
    STEPS_K.find((step) => step * 3 * 100_000 >= highest) ?? STEPS_K[STEPS_K.length - 1] ?? 1000;
  const maxCents = stepK * 3 * 100_000;

  const ticks = [0, 1, 2, 3].map((index) => ({
    y: round(BOTTOM - (index / 3) * (BOTTOM - TOP)),
    label: formatK(index * stepK * 100_000),
  }));

  const count = days.length;
  const points: ChartPoint[] = days.map((day, index) => ({
    x: round(count === 1 ? LEFT : LEFT + (index * (RIGHT - LEFT)) / (count - 1)),
    y: round(BOTTOM - (day.revenueCents / maxCents) * (BOTTOM - TOP)),
    date: day.date,
    revenueCents: day.revenueCents,
  }));

  const line = points.map((point) => `${point.x},${point.y}`).join(' ');
  const last = points[points.length - 1];
  const area = last ? `${LEFT},${BOTTOM} ${line} ${last.x},${BOTTOM}` : '';

  const peak =
    highest > 0 ? (points.find((point) => point.revenueCents === highest) ?? null) : null;

  const indexes = [...new Set([0, 1, 2, 3, 4].map((step) => Math.round((step * (count - 1)) / 4)))];
  const xLabels = indexes.flatMap((index) => {
    const point = points[index];
    return point ? [{ x: point.x, label: formatDay(point.date) }] : [];
  });

  return { ticks, points, line, area, peak, xLabels };
}
