import { describe, expect, it } from 'vitest';
import { parseStockParams, stockHref } from './query';

describe('parseStockParams', () => {
  it('defaults to every variant on page 1', () => {
    expect(parseStockParams(new URLSearchParams())).toEqual({ lowOnly: false, page: 1 });
  });

  it('reads the filter and the page', () => {
    expect(parseStockParams(new URLSearchParams('faible=1&page=3'))).toEqual({
      lowOnly: true,
      page: 3,
    });
  });

  it('ignores a broken page', () => {
    expect(parseStockParams(new URLSearchParams('page=abc')).page).toBe(1);
    expect(parseStockParams(new URLSearchParams('page=0')).page).toBe(1);
    expect(parseStockParams(new URLSearchParams('page=2.5')).page).toBe(1);
  });
});

describe('stockHref', () => {
  it('leaves out the default values', () => {
    expect(stockHref({ lowOnly: false, page: 1 })).toBe('/admin/stock');
    expect(stockHref({ lowOnly: true, page: 1 })).toBe('/admin/stock?faible=1');
    expect(stockHref({ lowOnly: true, page: 2 })).toBe('/admin/stock?faible=1&page=2');
  });
});
