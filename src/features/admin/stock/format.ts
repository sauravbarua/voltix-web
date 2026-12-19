import type { Movement } from './schemas';

/** Same value as LOW_STOCK_THRESHOLD in voltix-api (src/modules/inventory/availability.ts). */
export const LOW_STOCK_THRESHOLD = 5;

export type StockLevel = 'OUT' | 'LOW' | 'OK';

export function stockLevel(stockAvailable: number): StockLevel {
  if (stockAvailable <= 0) return 'OUT';
  return stockAvailable <= LOW_STOCK_THRESHOLD ? 'LOW' : 'OK';
}

export const LEVEL_LABEL: Record<StockLevel, string> = {
  OUT: 'Épuisé',
  LOW: 'Stock faible',
  OK: 'OK',
};

export const LEVEL_TONE: Record<StockLevel, string> = {
  OUT: 'bg-bad-bg text-bad-ink',
  LOW: 'bg-warn-bg text-warn-ink',
  OK: 'bg-ok-bg text-ok-ink',
};

export const LEVEL_DOT: Record<StockLevel, string> = {
  OUT: 'bg-bad-dot',
  LOW: 'bg-warn-dot',
  OK: 'bg-ok-dot',
};

export const MOVEMENT_LABEL: Record<Movement['type'], string> = {
  RECEIPT: 'Réception',
  ADJUSTMENT: 'Ajustement',
  RESERVE: 'Réservation',
  RELEASE: 'Libération',
};

/** `+20`, `−2` (a real minus sign) or `0`. */
export function signed(value: number): string {
  if (value > 0) return `+${value}`;
  if (value < 0) return `−${Math.abs(value)}`;
  return '0';
}

const DATE_TIME = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Paris',
});

export function formatDateTime(iso: string): string {
  return DATE_TIME.format(new Date(iso));
}
