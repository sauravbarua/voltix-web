// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Rating } from './rating';

describe('Rating', () => {
  it('describes the average for screen readers', () => {
    render(<Rating average={4.8} count={2210} />);

    expect(screen.getByRole('img', { name: 'Note moyenne : 4,8 sur 5' })).toBeInTheDocument();
    expect(screen.getByText('(2210)')).toBeInTheDocument();
  });

  it('always shows one decimal', () => {
    render(<Rating average={4} count={1} />);

    expect(screen.getByRole('img', { name: 'Note moyenne : 4,0 sur 5' })).toBeInTheDocument();
  });

  it('says so when there is no review yet', () => {
    render(<Rating average={null} count={0} />);

    expect(screen.getByText('Pas encore d’avis')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
