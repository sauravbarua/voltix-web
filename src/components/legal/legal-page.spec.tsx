// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { LegalDocument } from '@/features/legal/types';

import { LegalPage } from './legal-page';

const doc: LegalDocument = {
  title: 'Document d’essai',
  updatedAt: '2026-12-01',
  sections: [
    { id: 's1', title: '1. Premier point', paragraphs: ['Texte du premier point.'] },
    { id: 's2', title: '2. Second point', paragraphs: ['Texte du second point.', 'Suite.'] },
  ],
};

afterEach(cleanup);

describe('LegalPage', () => {
  it('shows the title, the update date and every section', () => {
    render(<LegalPage doc={doc} path="/essai" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Document d’essai' })).toBeTruthy();
    expect(screen.getByText('1er décembre 2026')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: '2. Second point' }).id).toBe('s2');
    expect(screen.getByText('Suite.')).toBeTruthy();
  });

  it('links the table of contents to the headings', () => {
    render(<LegalPage doc={doc} path="/essai" />);
    const toc = screen.getByRole('navigation', { name: 'Sommaire' });
    const hrefs = Array.from(toc.querySelectorAll('a')).map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(['#s1', '#s2']);
  });
});
