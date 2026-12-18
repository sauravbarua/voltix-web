// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RetryButton } from './retry-button';

const router = vi.hoisted(() => ({ refresh: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

describe('RetryButton', () => {
  it('asks Next to render the page again', () => {
    render(<RetryButton />);

    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));

    expect(router.refresh).toHaveBeenCalledTimes(1);
  });
});
