import { describe, expect, it } from 'vitest';
import { parseReviewParams, reviewsHref, statusFilter } from './query';

describe('parseReviewParams', () => {
  it('defaults to every review on page 1', () => {
    expect(parseReviewParams(new URLSearchParams())).toEqual({ visibility: 'ALL', page: 1 });
  });

  it('reads the visibility and the page', () => {
    expect(parseReviewParams(new URLSearchParams('visibilite=masques&page=2'))).toEqual({
      visibility: 'HIDDEN',
      page: 2,
    });
    expect(parseReviewParams(new URLSearchParams('visibilite=visibles')).visibility).toBe(
      'PUBLISHED',
    );
  });

  it('ignores broken values', () => {
    expect(parseReviewParams(new URLSearchParams('visibilite=x&page=0'))).toEqual({
      visibility: 'ALL',
      page: 1,
    });
  });
});

describe('reviewsHref and statusFilter', () => {
  it('leaves out the defaults', () => {
    expect(reviewsHref({ visibility: 'ALL', page: 1 })).toBe('/admin/avis');
    expect(reviewsHref({ visibility: 'HIDDEN', page: 1 })).toBe('/admin/avis?visibilite=masques');
    expect(reviewsHref({ visibility: 'PUBLISHED', page: 3 })).toBe(
      '/admin/avis?visibilite=visibles&page=3',
    );
    expect(statusFilter('ALL')).toBeNull();
    expect(statusFilter('HIDDEN')).toBe('HIDDEN');
  });
});
