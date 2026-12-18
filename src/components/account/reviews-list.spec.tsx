// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { MyReview } from '@/features/account/schemas';

import { ReviewsList } from './reviews-list';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  fetchMyReviews: vi.fn(),
  updateReview: vi.fn(),
  deleteReview: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }));
vi.mock('@/features/account/api', () => ({
  fetchMyReviews: mocks.fetchMyReviews,
  updateReview: mocks.updateReview,
  deleteReview: mocks.deleteReview,
}));

const review = (overrides: Partial<MyReview> = {}): MyReview => ({
  id: 'r1',
  rating: 5,
  title: 'Le meilleur casque',
  body: 'Réduction de bruit impressionnante.',
  authorName: 'Camille M.',
  createdAt: '2026-12-08T10:00:00.000Z',
  updatedAt: '2026-12-08T10:00:00.000Z',
  status: 'PUBLISHED',
  product: { name: 'Casque WH-1000XM5', slug: 'casque-wh-1000xm5' },
  ...overrides,
});

const page = (items: MyReview[], total = items.length) => ({ items, page: 1, pageSize: 10, total });

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('ReviewsList', () => {
  it('lists the reviews and locks the edit of a hidden one', async () => {
    mocks.fetchMyReviews.mockResolvedValue(
      page([
        review(),
        review({
          id: 'r2',
          title: 'Installation en deux minutes',
          status: 'HIDDEN',
          product: { name: 'SSD 980 PRO', slug: 'ssd-980-pro' },
        }),
      ]),
    );
    render(<ReviewsList />);
    expect(await screen.findByText('Le meilleur casque')).toBeTruthy();
    expect(screen.getByText('Masqué par la modération')).toBeTruthy();
    const hiddenEdit = screen.getByRole('button', { name: 'Modifier l’avis sur SSD 980 PRO' });
    expect((hiddenEdit as HTMLButtonElement).disabled).toBe(true);
  });

  it('edits a review and shows the new text', async () => {
    mocks.fetchMyReviews.mockResolvedValue(page([review()]));
    mocks.updateReview.mockResolvedValue({
      id: 'r1',
      rating: 4,
      title: 'Très bon casque',
      body: 'Réduction de bruit impressionnante.',
      authorName: 'Camille M.',
      createdAt: '2026-12-08T10:00:00.000Z',
      updatedAt: '2026-12-18T10:00:00.000Z',
    });
    render(<ReviewsList />);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Modifier l’avis sur Casque WH-1000XM5' }),
    );
    fireEvent.click(screen.getByRole('radio', { name: '4 sur 5' }));
    fireEvent.change(screen.getByLabelText(/^Titre/), { target: { value: 'Très bon casque' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() =>
      expect(mocks.updateReview).toHaveBeenCalledWith('r1', {
        rating: 4,
        title: 'Très bon casque',
        body: 'Réduction de bruit impressionnante.',
      }),
    );
    expect(await screen.findByText('Très bon casque')).toBeTruthy();
  });

  it('asks for a title before saving', async () => {
    mocks.fetchMyReviews.mockResolvedValue(page([review()]));
    render(<ReviewsList />);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Modifier l’avis sur Casque WH-1000XM5' }),
    );
    fireEvent.change(screen.getByLabelText(/^Titre/), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Le titre est obligatoire.')).toBeTruthy();
    expect(mocks.updateReview).not.toHaveBeenCalled();
  });

  it('deletes a review after a confirmation', async () => {
    mocks.fetchMyReviews.mockResolvedValue(page([review()]));
    mocks.deleteReview.mockResolvedValue(undefined);
    render(<ReviewsList />);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Supprimer l’avis sur Casque WH-1000XM5' }),
    );
    fireEvent.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Supprimer' }),
    );
    await waitFor(() => expect(mocks.deleteReview).toHaveBeenCalledWith('r1'));
    expect(await screen.findByText('Vous n’avez pas encore donné d’avis')).toBeTruthy();
  });
});
