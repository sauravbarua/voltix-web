import { describe, expect, it } from 'vitest';

import { DEFAULT_PARAMS, adminOrdersHref, hasFilters, parseAdminOrdersParams } from './query';

describe('parseAdminOrdersParams', () => {
  it('reads a valid URL', () => {
    expect(
      parseAdminOrdersParams({ status: 'PAID', search: ' camille ', page: '3', pageSize: '25' }),
    ).toEqual({ status: 'PAID', search: 'camille', page: 3, pageSize: 25 });
  });

  it('falls back to the defaults for anything unexpected', () => {
    expect(
      parseAdminOrdersParams({ status: 'NOPE', page: '-2', pageSize: '7', search: '   ' }),
    ).toEqual(DEFAULT_PARAMS);
    expect(parseAdminOrdersParams({})).toEqual(DEFAULT_PARAMS);
  });

  it('takes the first value of a repeated parameter', () => {
    expect(parseAdminOrdersParams({ status: ['SHIPPED', 'PAID'] }).status).toBe('SHIPPED');
  });
});

describe('adminOrdersHref', () => {
  it('leaves the defaults out and goes back to page 1 on a change', () => {
    const params = { ...DEFAULT_PARAMS, page: 4, search: 'camille' };
    expect(adminOrdersHref(params, { status: 'PAID' })).toBe(
      '/admin/commandes?search=camille&status=PAID',
    );
    expect(adminOrdersHref(params, { page: 5 })).toBe('/admin/commandes?search=camille&page=5');
    expect(adminOrdersHref(DEFAULT_PARAMS)).toBe('/admin/commandes');
    expect(hasFilters(params)).toBe(true);
    expect(hasFilters(DEFAULT_PARAMS)).toBe(false);
  });
});
