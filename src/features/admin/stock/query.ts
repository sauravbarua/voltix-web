import { ADMIN_STOCK_PATH } from './paths';

export const STOCK_PAGE_SIZE = 20;

interface ParamsReader {
  get(name: string): string | null;
}

export interface StockParams {
  lowOnly: boolean;
  page: number;
}

/** URL: `?faible=1&page=2`. Anything unreadable falls back to the defaults. */
export function parseStockParams(params: ParamsReader): StockParams {
  const raw = Number(params.get('page'));
  const page = Number.isInteger(raw) && raw >= 1 && raw <= 10_000 ? raw : 1;
  return { lowOnly: params.get('faible') === '1', page };
}

export function stockHref({ lowOnly, page }: StockParams): string {
  const params = new URLSearchParams();
  if (lowOnly) params.set('faible', '1');
  if (page > 1) params.set('page', String(page));
  const search = params.toString();
  return search ? `${ADMIN_STOCK_PATH}?${search}` : ADMIN_STOCK_PATH;
}
