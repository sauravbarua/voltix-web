export const ADMIN_DASHBOARD_PATH = '/admin';
export const PERIODS = [7, 30, 90] as const;
export type Period = (typeof PERIODS)[number];
export const DEFAULT_PERIOD: Period = 30;

interface ParamsReader {
  get(name: string): string | null;
}

/** URL: `?periode=7`. Anything else means 30 days. */
export function parsePeriod(params: ParamsReader): Period {
  const value = Number(params.get('periode'));
  return PERIODS.find((period) => period === value) ?? DEFAULT_PERIOD;
}

export function dashboardHref(period: Period): string {
  return period === DEFAULT_PERIOD
    ? ADMIN_DASHBOARD_PATH
    : `${ADMIN_DASHBOARD_PATH}?periode=${period}`;
}

export interface DayRange {
  /** First day, inclusive, `YYYY-MM-DD` (Paris calendar day). */
  from: string;
  /** Last day, inclusive. */
  to: string;
}

const DAY_MS = 86_400_000;

export const shiftDay = (day: string, days: number): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

const PARIS_DAY = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Paris',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Today's calendar day in Paris, like the API computes it. */
export function parisToday(now: Date = new Date()): string {
  const parts = PARIS_DAY.formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

/** The last `period` days, today included. */
export const rangeFor = (period: number, today: string): DayRange => ({
  from: shiftDay(today, 1 - period),
  to: today,
});

/** The period of the same length that ends the day before `range` starts. */
export const previousRange = (range: DayRange, period: number): DayRange => ({
  from: shiftDay(range.from, -period),
  to: shiftDay(range.from, -1),
});
