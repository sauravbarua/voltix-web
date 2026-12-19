/** Change in percent, or null when there is no earlier figure to compare with. */
export function percentChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

/** `+12,4 %`, `−2,3 %` (a real minus) or `0 %`. */
export function formatPercent(value: number): string {
  const text = Math.abs(value).toFixed(1).replace('.', ',');
  if (Number(text.replace(',', '.')) === 0) return '0 %';
  return `${value > 0 ? '+' : '−'}${text} %`;
}

export function averageBasketCents(revenueCents: number, orders: number): number {
  return orders === 0 ? 0 : Math.round(revenueCents / orders);
}

/** `points` of a small `viewBox="0 0 80 24"` line, or null with fewer than two values. */
export function sparklinePoints(values: number[], width = 80, height = 24, pad = 2): string | null {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const step = width / (values.length - 1);
  return values
    .map((value, index) => {
      const y =
        max === min
          ? height / 2
          : height - pad - ((value - min) / (max - min)) * (height - 2 * pad);
      return `${Number((index * step).toFixed(1))},${Number(y.toFixed(1))}`;
    })
    .join(' ');
}
