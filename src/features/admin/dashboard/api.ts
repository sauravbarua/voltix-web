import { apiRequest } from '@/lib/api/request';
import { listInventory } from '@/features/admin/stock/api';
import type { InventoryPage } from '@/features/admin/stock/schemas';
import { parisToday, previousRange, rangeFor, type DayRange } from './period';
import { statsSchema, type AdminStats } from './schemas';

export interface DashboardData {
  current: AdminStats;
  /** Null when the previous period could not be loaded: the trends are then hidden. */
  previous: AdminStats | null;
  /** Null when the low-stock list could not be loaded: only the count is shown. */
  lowStock: InventoryPage | null;
}

function getStats(range: DayRange, signal: AbortSignal) {
  return apiRequest('/admin/stats', statsSchema, {
    query: { from: range.from, to: range.to },
    signal,
  });
}

/** The period, the one before it (for the trends) and the variants running low, in parallel. */
export async function loadDashboard(period: number, signal: AbortSignal): Promise<DashboardData> {
  const range = rangeFor(period, parisToday());
  const [current, previous, lowStock] = await Promise.all([
    getStats(range, signal),
    getStats(previousRange(range, period), signal).catch(() => null),
    listInventory({ page: 1, lowOnly: true, signal }).catch(() => null),
  ]);
  return { current, previous, lowStock };
}
