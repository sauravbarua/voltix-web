import { describe, expect, it } from 'vitest';
import { makeDetail } from './product-fixtures';
import {
  defaultVariant,
  findVariant,
  initialSelection,
  selectValue,
  valueState,
  variantImages,
} from './variant-selection';

const detail = makeDetail();

describe('variant selection', () => {
  it('starts from the default variant', () => {
    expect(defaultVariant(detail)?.id).toBe('v1');
    expect(initialSelection(detail)).toEqual({ couleur: 'noir', stockage: '128' });
  });

  it('falls back to the first variant when the default id is unknown', () => {
    expect(defaultVariant(makeDetail({ defaultVariantId: 'nope' }))?.id).toBe('v1');
    expect(defaultVariant(makeDetail({ variants: [] }))).toBeNull();
  });

  it('finds the variant of a selection, or none', () => {
    expect(findVariant(detail, { couleur: 'bleu', stockage: '128' })?.id).toBe('v3');
    expect(findVariant(detail, { couleur: 'bleu', stockage: '256' })).toBeNull();
  });

  it('marks out-of-stock and missing combinations as unavailable', () => {
    const noir128 = { couleur: 'noir', stockage: '128' };
    const bleu128 = { couleur: 'bleu', stockage: '128' };

    expect(valueState(detail, noir128, 'stockage', '256')).toBe('unavailable');
    expect(valueState(detail, noir128, 'couleur', 'bleu')).toBe('available');
    expect(valueState(detail, bleu128, 'stockage', '256')).toBe('unavailable');
  });

  it('changes one axis when the combination exists', () => {
    expect(selectValue(detail, { couleur: 'noir', stockage: '128' }, 'couleur', 'bleu')).toEqual({
      couleur: 'bleu',
      stockage: '128',
    });
  });

  it('jumps to the nearest variant when the combination does not exist', () => {
    expect(selectValue(detail, { couleur: 'bleu', stockage: '128' }, 'stockage', '256')).toEqual({
      couleur: 'noir',
      stockage: '256',
    });
  });

  it('shows the images of a variant, or all of them when it has none of its own', () => {
    const ids = (variantId: string | null) =>
      variantImages(detail, detail.variants.find((v) => v.id === variantId) ?? null).map(
        (i) => i.id,
      );

    expect(ids('v1')).toEqual(['i1', 'i2']);
    expect(ids('v3')).toEqual(['i3']);
    expect(ids(null)).toEqual(['i1', 'i2', 'i3']);
  });
});
