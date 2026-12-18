// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EMPTY_PARAMS } from '@/features/catalog/listing-query';
import { SortSelect } from './sort-select';

const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

describe('SortSelect', () => {
  it('goes to the same listing with the chosen sort', () => {
    render(<SortSelect pathname="/marques/lenovo" params={EMPTY_PARAMS} />);

    fireEvent.change(screen.getByLabelText('Trier par'), { target: { value: 'price_asc' } });

    expect(router.push).toHaveBeenCalledWith('/marques/lenovo?sort=price_asc', { scroll: false });
  });
});
