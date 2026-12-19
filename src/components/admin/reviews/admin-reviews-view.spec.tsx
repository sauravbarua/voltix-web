// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AdminReviewPage } from '@/features/admin/reviews/schemas';
import { AdminReviewsView } from './admin-reviews-view';

const nav = vi.hoisted(() => ({ replace: vi.fn(), params: new URLSearchParams() }));
const api = vi.hoisted(() => ({ list: vi.fn(), setHidden: vi.fn() }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: nav.replace }),
  useSearchParams: () => nav.params,
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/features/admin/reviews/api', () => ({
  listAdminReviews: api.list,
  setReviewHidden: api.setHidden,
}));

const PAGE: AdminReviewPage = {
  items: [
    {
      id: 'r1',
      rating: 5,
      title: 'Excellent',
      body: 'Fluide, léger, et la batterie tient la journée.',
      authorName: 'Sophie L.',
      createdAt: '2026-12-08T10:00:00.000Z',
      updatedAt: '2026-12-08T10:00:00.000Z',
      status: 'PUBLISHED',
      product: { id: 'p1', name: 'iPhone 15', slug: 'iphone-15' },
    },
    {
      id: 'r2',
      rating: 1,
      title: 'Déçu',
      body: 'La batterie m’a déçu après trois mois.',
      authorName: 'Nadia K.',
      createdAt: '2026-12-02T10:00:00.000Z',
      updatedAt: '2026-12-02T10:00:00.000Z',
      status: 'HIDDEN',
      product: { id: 'p2', name: 'JBL Flip 6', slug: 'jbl-flip-6' },
    },
  ],
  page: 1,
  pageSize: 20,
  total: 2,
};

beforeEach(() => {
  nav.replace.mockReset();
  nav.params = new URLSearchParams();
  api.list.mockReset().mockResolvedValue(PAGE);
  api.setHidden.mockReset().mockResolvedValue(PAGE.items[0]);
});
afterEach(cleanup);

describe('AdminReviewsView', () => {
  it('lists the reviews with their visibility', async () => {
    render(<AdminReviewsView />);
    expect(await screen.findByText('Sophie L.')).toBeTruthy();
    expect(screen.getByText('Excellent')).toBeTruthy();
    expect(screen.getByText('8 déc. 2026')).toBeTruthy();
    expect(screen.getByText('Visible')).toBeTruthy();
    expect(screen.getByText('Masqué')).toBeTruthy();
    expect(api.list).toHaveBeenCalledWith(expect.objectContaining({ page: 1, status: null }));
  });

  it('puts the visibility filter in the URL and sends it to the API', async () => {
    render(<AdminReviewsView />);
    await screen.findByText('Sophie L.');
    fireEvent.change(screen.getByLabelText('Visibilité'), { target: { value: 'HIDDEN' } });
    expect(nav.replace).toHaveBeenCalledWith('/admin/avis?visibilite=masques');
  });

  it('reads the filter from the URL', async () => {
    nav.params = new URLSearchParams('visibilite=masques&page=2');
    render(<AdminReviewsView />);
    await screen.findByText('Sophie L.');
    expect(api.list).toHaveBeenCalledWith(expect.objectContaining({ page: 2, status: 'HIDDEN' }));
  });

  it('hides a review after confirmation and loads the list again', async () => {
    render(<AdminReviewsView />);
    await screen.findByText('Sophie L.');
    fireEvent.click(screen.getByRole('button', { name: 'Masquer l’avis de Sophie L.' }));
    expect(await screen.findByText('Masquer cet avis ?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Masquer l’avis' }));
    await waitFor(() => expect(api.setHidden).toHaveBeenCalledWith('r1', true));
    await waitFor(() => expect(api.list).toHaveBeenCalledTimes(2));
  });

  it('shows a hidden review again after confirmation', async () => {
    render(<AdminReviewsView />);
    await screen.findByText('Nadia K.');
    fireEvent.click(screen.getByRole('button', { name: 'Afficher l’avis de Nadia K.' }));
    expect(await screen.findByText('Afficher cet avis ?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Afficher l’avis' }));
    await waitFor(() => expect(api.setHidden).toHaveBeenCalledWith('r2', false));
  });

  it('says so when there is nothing to show', async () => {
    api.list.mockResolvedValue({ items: [], page: 1, pageSize: 20, total: 0 });
    render(<AdminReviewsView />);
    expect(await screen.findByText('Aucun avis à afficher')).toBeTruthy();
  });

  it('shows an error and loads again on retry', async () => {
    api.list.mockRejectedValueOnce(new Error('down'));
    render(<AdminReviewsView />);
    expect(await screen.findByText('Impossible de charger les avis')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByText('Sophie L.')).toBeTruthy();
  });
});
