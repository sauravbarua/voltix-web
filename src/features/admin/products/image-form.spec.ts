import { describe, expect, it } from 'vitest';
import { altError, checkImageFile, MAX_IMAGE_BYTES, toImageFormData } from './image-form';

describe('checkImageFile', () => {
  it('accepts a normal image', () => {
    expect(checkImageFile({ type: 'image/webp', size: 1000 })).toBeNull();
  });

  it('refuses other formats, empty files and files over 2 Mo', () => {
    expect(checkImageFile({ type: 'image/gif', size: 1000 })).toMatch(/format/);
    expect(checkImageFile({ type: 'image/png', size: 0 })).toMatch(/vide/);
    expect(checkImageFile({ type: 'image/png', size: MAX_IMAGE_BYTES + 1 })).toBe('dépasse 2 Mo.');
    expect(checkImageFile({ type: 'image/png', size: MAX_IMAGE_BYTES })).toBeNull();
  });
});

describe('altError', () => {
  it('requires a text of at most 200 characters', () => {
    expect(altError('   ')).toBe('Saisissez le texte alternatif.');
    expect(altError('a'.repeat(201))).toMatch(/200/);
    expect(altError('Vue de face')).toBeNull();
  });
});

describe('toImageFormData', () => {
  const file = new File(['x'], 'a.png', { type: 'image/png' });

  it('sends the file and a trimmed alt', () => {
    const form = toImageFormData(file, { alt: ' Vue de face ', variantId: null });
    expect(form.get('image')).toBeInstanceOf(File);
    expect(JSON.parse(String(form.get('data')))).toEqual({ alt: 'Vue de face' });
  });

  it('adds the variant when one is chosen', () => {
    const form = toImageFormData(file, { alt: 'Dos', variantId: 'v1' });
    expect(JSON.parse(String(form.get('data')))).toEqual({ alt: 'Dos', variantId: 'v1' });
  });
});
