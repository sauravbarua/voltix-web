// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeDetail } from '@/features/catalog/product-fixtures';
import { DEFAULT_REVIEWS_PARAMS } from '@/features/catalog/reviews-query';
import { ReviewsSection } from './reviews-section';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

const rating = makeDetail().rating;
const review = {
  id: 'r1',
  rating: 4,
  title: 'Très bon téléphone',
  body: 'Photos superbes.',
  authorName: 'Julien P.',
  createdAt: '2026-11-09T10:00:00.000Z',
  updatedAt: '2026-11-09T10:00:00.000Z',
};

function renderSection(reviews: Parameters<typeof ReviewsSection>[0]['reviews']) {
  return render(
    <ReviewsSection
      slug="iphone-15"
      rating={rating}
      reviews={reviews}
      params={DEFAULT_REVIEWS_PARAMS}
    />,
  );
}

describe('ReviewsSection', () => {
  it('lists the reviews and the rating distribution', () => {
    renderSection({ items: [review], page: 1, pageSize: 5, total: 1 });

    expect(screen.getByText('Très bon téléphone')).toBeInTheDocument();
    expect(screen.getByText('Julien P. · 9 novembre 2026')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Répartition des notes' })).toBeInTheDocument();
  });

  it('shows an empty state when there is no review', () => {
    renderSection({ items: [], page: 1, pageSize: 5, total: 0 });

    expect(screen.getByText('Aucun avis pour le moment')).toBeInTheDocument();
  });

  it('shows an error panel when the reviews could not be loaded', () => {
    renderSection(null);

    expect(screen.getByText('Impossible de charger les avis')).toBeInTheDocument();
  });
});
