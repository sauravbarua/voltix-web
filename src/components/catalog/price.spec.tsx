// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Price } from './price';

describe('Price', () => {
  it('shows only the price when there is no reduction', () => {
    render(<Price cents={9999} compareAtCents={null} />);

    expect(screen.getByText('99,99 €')).toBeInTheDocument();
    expect(screen.queryByText('Promo')).not.toBeInTheDocument();
  });

  it('shows the old price and a promo tag on a reduction', () => {
    render(<Price cents={69900} compareAtCents={99900} />);

    expect(screen.getByText('699,00 €')).toBeInTheDocument();
    expect(screen.getByText('999,00 €')).toBeInTheDocument();
    expect(screen.getByText('Ancien prix :')).toBeInTheDocument();
    expect(screen.getByText('Promo')).toBeInTheDocument();
  });

  it('says "À partir de" when the product has several prices', () => {
    render(<Price cents={147900} compareAtCents={null} from />);

    expect(screen.getByText('À partir de')).toBeInTheDocument();
  });
});
