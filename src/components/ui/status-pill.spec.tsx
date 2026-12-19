// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { StatusPill } from './status-pill';

afterEach(cleanup);

describe('StatusPill', () => {
  it('shows the label with the given colours and a decorative dot', () => {
    render(<StatusPill label="Payée" badge="bg-ok-bg text-ok-ink" dot="bg-ok-dot" />);
    const pill = screen.getByText('Payée');
    expect(pill.className).toContain('bg-ok-bg');
    const dot = pill.querySelector('span');
    expect(dot?.className).toContain('bg-ok-dot');
    expect(dot?.getAttribute('aria-hidden')).toBe('true');
  });
});
