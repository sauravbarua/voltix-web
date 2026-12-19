import { describe, expect, it } from 'vitest';

import { cgv } from './cgv';
import { legalNotice } from './legal-notice';
import { privacy } from './privacy';

const documents = [cgv, privacy, legalNotice];

describe('legal documents', () => {
  it.each(documents)('numbers the sections of "$title" in order', (doc) => {
    doc.sections.forEach((section, index) => {
      expect(section.id).toBe(`s${index + 1}`);
      expect(section.title.startsWith(`${index + 1}. `)).toBe(true);
      expect(section.paragraphs.length).toBeGreaterThan(0);
    });
  });

  it('gives each document its own title and a readable date', () => {
    expect(new Set(documents.map((doc) => doc.title)).size).toBe(documents.length);
    for (const doc of documents) expect(doc.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('keeps the CGV facts the checkout relies on', () => {
    const text = cgv.sections.flatMap((section) => section.paragraphs).join(' ');
    expect(text).toContain('4,90 €');
    expect(text).toContain('14 jours');
    expect(text).toContain('30 minutes');
  });
});
