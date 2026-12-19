import { describe, expect, it } from 'vitest';
import { buildRevenueChart, formatDay, formatK } from './chart';
import type { StatsDay } from './schemas';

const day = (date: string, revenueCents: number): StatsDay => ({
  date,
  revenueCents,
  orders: 1,
  newCustomers: 0,
});

describe('formatK', () => {
  it('writes thousands of euros with a comma', () => {
    expect(formatK(860_000)).toBe('8,6 k€');
    expect(formatK(0)).toBe('0 k€');
    expect(formatK(300_000)).toBe('3 k€');
  });
});

describe('formatDay', () => {
  it('writes a short French date', () => {
    expect(formatDay('2026-11-18')).toBe('18 nov.');
    expect(formatDay('2026-12-09')).toBe('9 déc.');
  });
});

describe('buildRevenueChart', () => {
  const days = [day('2026-12-15', 300_000), day('2026-12-16', 860_000), day('2026-12-17', 0)];

  it('rounds the top of the scale and spreads the days from left to right', () => {
    const chart = buildRevenueChart(days);
    expect(chart.ticks.map((tick) => tick.label)).toEqual(['0 k€', '3 k€', '6 k€', '9 k€']);
    expect(chart.ticks[0]?.y).toBe(200);
    expect(chart.ticks[3]?.y).toBe(20);
    expect(chart.points.map((point) => point.x)).toEqual([40, 365, 690]);
  });

  it('finds the best day', () => {
    const chart = buildRevenueChart(days);
    expect(chart.peak?.date).toBe('2026-12-16');
    expect(chart.area.startsWith('40,200 ')).toBe(true);
    expect(chart.area.endsWith(' 690,200')).toBe(true);
  });

  it('survives a period with no revenue and a single day', () => {
    const flat = buildRevenueChart([day('2026-12-15', 0), day('2026-12-16', 0)]);
    expect(flat.peak).toBeNull();
    expect(flat.line).not.toContain('NaN');
    const single = buildRevenueChart([day('2026-12-15', 500_000)]);
    expect(single.points).toHaveLength(1);
    expect(single.points[0]?.x).toBe(40);
    expect(buildRevenueChart([]).line).toBe('');
  });

  it('labels about five days along the axis', () => {
    const many = Array.from({ length: 30 }, (_, index) =>
      day(`2026-11-${String(index + 1).padStart(2, '0')}`, 1000),
    );
    expect(buildRevenueChart(many).xLabels).toHaveLength(5);
  });
});
