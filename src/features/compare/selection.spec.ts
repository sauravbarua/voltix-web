import { describe, expect, it } from 'vitest';

import { parseSelection, toggleItem, type CompareItem } from './selection';

const item = (slug: string): CompareItem => ({ slug, name: slug.toUpperCase() });

describe('parseSelection', () => {
  it('reads a stored list, dropping duplicates and anything malformed', () => {
    const text = JSON.stringify([item('a'), item('a'), { slug: 3 }, 'x', item('b')]);
    expect(parseSelection(text)).toEqual([item('a'), item('b')]);
  });

  it('gives an empty list for missing or broken data', () => {
    expect(parseSelection(null)).toEqual([]);
    expect(parseSelection('not json')).toEqual([]);
    expect(parseSelection('{"slug":"a"}')).toEqual([]);
  });

  it('keeps at most three products', () => {
    const text = JSON.stringify(['a', 'b', 'c', 'd'].map(item));
    expect(parseSelection(text)).toHaveLength(3);
  });
});

describe('toggleItem', () => {
  it('adds, removes, and refuses a fourth product', () => {
    const one = toggleItem([], item('a'));
    expect(one).toEqual({ list: [item('a')], result: 'added' });
    expect(toggleItem(one.list, item('a'))).toEqual({ list: [], result: 'removed' });
    const full = [item('a'), item('b'), item('c')];
    expect(toggleItem(full, item('d'))).toEqual({ list: full, result: 'full' });
  });
});
