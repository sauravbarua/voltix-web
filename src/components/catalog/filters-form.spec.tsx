// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_PARAMS, type ListingParams } from '@/features/catalog/listing-query';
import { FiltersForm } from './filters-form';

const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

const PATH = '/categories/smartphones';
const BRANDS = [
  { value: 'apple', label: 'Apple', count: 21 },
  { value: 'samsung', label: 'Samsung', count: 15 },
];

function renderForm(params: ListingParams = EMPTY_PARAMS) {
  return render(
    <FiltersForm
      idPrefix="t"
      pathname={PATH}
      params={params}
      bounds={{ min: 2500, max: 229900 }}
      brands={BRANDS}
      subcategories={[{ name: 'iPhone', href: '/categories/iphone' }]}
    />,
  );
}

beforeEach(() => {
  router.push.mockClear();
});

describe('FiltersForm', () => {
  it('links the subcategories', () => {
    renderForm();

    expect(screen.getByRole('link', { name: 'iPhone' }).getAttribute('href')).toBe(
      '/categories/iphone',
    );
  });

  it('filters by brand', () => {
    renderForm();

    fireEvent.click(screen.getByRole('radio', { name: /^Apple/ }));

    expect(router.push).toHaveBeenCalledWith(`${PATH}?brand=apple`, { scroll: false });
  });

  it('clears the brand with "Toutes les marques"', () => {
    renderForm({ ...EMPTY_PARAMS, brand: 'apple' });

    fireEvent.click(screen.getByRole('radio', { name: 'Toutes les marques' }));

    expect(router.push).toHaveBeenCalledWith(PATH, { scroll: false });
  });

  it('turns the in-stock switch into a filter', () => {
    renderForm();

    fireEvent.click(screen.getByRole('switch', { name: 'En stock uniquement' }));

    expect(router.push).toHaveBeenCalledWith(`${PATH}?inStock=true`, { scroll: false });
  });

  it('filters by minimum rating', () => {
    renderForm();

    fireEvent.click(screen.getByRole('radio', { name: '4 étoiles et plus' }));

    expect(router.push).toHaveBeenCalledWith(`${PATH}?minRating=4`, { scroll: false });
  });

  it('refuses a price that is not an amount and does not navigate', () => {
    renderForm();
    const min = screen.getByLabelText('Min');

    fireEvent.change(min, { target: { value: 'abc' } });
    fireEvent.blur(min);

    expect(screen.getByRole('alert').textContent).toContain('montant valide');
    expect(router.push).not.toHaveBeenCalled();
  });

  it('refuses a minimum above the maximum', () => {
    renderForm();

    fireEvent.change(screen.getByLabelText('Min'), { target: { value: '500' } });
    fireEvent.change(screen.getByLabelText('Max'), { target: { value: '100' } });
    fireEvent.blur(screen.getByLabelText('Max'));

    expect(screen.getByRole('alert').textContent).toContain('dépasse');
    expect(router.push).not.toHaveBeenCalled();
  });

  it('sends a valid price range in cents', () => {
    renderForm();

    fireEvent.change(screen.getByLabelText('Min'), { target: { value: '300' } });
    fireEvent.change(screen.getByLabelText('Max'), { target: { value: '1 500' } });
    fireEvent.blur(screen.getByLabelText('Max'));

    expect(router.push).toHaveBeenCalledWith(`${PATH}?minPrice=30000&maxPrice=150000`, {
      scroll: false,
    });
  });
});
