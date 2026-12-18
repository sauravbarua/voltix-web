import { describe, expect, it } from 'vitest';
import {
  DEFAULT_REVIEWS_PARAMS,
  apiReviewsQuery,
  parseReviewsParams,
  reviewsHref,
} from './reviews-query';

describe('parseReviewsParams', () => {
  it('returns the defaults for an empty query', () => {
    expect(parseReviewsParams({})).toEqual(DEFAULT_REVIEWS_PARAMS);
  });

  it('reads the sort, the rating and the page', () => {
    expect(parseReviewsParams({ avisTri: 'rating_desc', avisNote: '4', avisPage: '3' })).toEqual({
      sort: 'rating_desc',
      rating: 4,
      page: 3,
    });
  });

  it('ignores invalid values', () => {
    expect(parseReviewsParams({ avisTri: 'x', avisNote: '9', avisPage: '0' })).toEqual(
      DEFAULT_REVIEWS_PARAMS,
    );
  });
});

describe('reviewsHref and apiReviewsQuery', () => {
  it('links to the reviews anchor, leaves defaults out and goes back to page 1', () => {
    const onPage3 = { ...DEFAULT_REVIEWS_PARAMS, page: 3 };

    expect(reviewsHref('iphone-15', DEFAULT_REVIEWS_PARAMS)).toBe('/produits/iphone-15#avis');
    expect(reviewsHref('iphone-15', onPage3, { sort: 'oldest' })).toBe(
      '/produits/iphone-15?avisTri=oldest#avis',
    );
    expect(reviewsHref('iphone-15', onPage3, { page: 2 })).toBe(
      '/produits/iphone-15?avisPage=2#avis',
    );
  });

  it('builds the API query', () => {
    expect(apiReviewsQuery(DEFAULT_REVIEWS_PARAMS)).toEqual({ pageSize: '5', sort: 'newest' });
    expect(apiReviewsQuery({ sort: 'rating_asc', rating: 4, page: 2 })).toEqual({
      pageSize: '5',
      sort: 'rating_asc',
      rating: '4',
      page: '2',
    });
  });
});
