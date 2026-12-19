import { describe, expect, it } from 'vitest';

import type { AdminCategory } from './schemas';
import { buildTree, isLeaf, moveChanges, parentOptions } from './tree';

const category = (
  id: string,
  name: string,
  parentId: string | null,
  position = 0,
): AdminCategory => ({
  id,
  parentId,
  name,
  slug: id,
  description: null,
  image: null,
  position,
  isActive: true,
});

const list = [
  category('tv', 'TV et son', null, 2),
  category('phone', 'Téléphonie', null, 1),
  category('smart', 'Smartphones', 'phone', 1),
  category('iphone', 'iPhone', 'smart', 1),
  category('watch', 'Montres', 'phone', 2),
];

describe('buildTree', () => {
  it('nests the categories and sorts them by position', () => {
    const tree = buildTree(list);
    expect(tree.map((node) => node.category.name)).toEqual(['Téléphonie', 'TV et son']);
    expect(tree[0]?.children.map((node) => node.category.name)).toEqual(['Smartphones', 'Montres']);
    expect(tree[0]?.children[0]?.children[0]?.depth).toBe(3);
  });

  it('keeps a category whose parent is missing at the top', () => {
    const tree = buildTree([category('x', 'Orpheline', 'gone')]);
    expect(tree).toHaveLength(1);
    expect(tree[0]?.depth).toBe(1);
  });
});

describe('parentOptions', () => {
  it('offers the categories that can still have a child, with their path', () => {
    expect(parentOptions(buildTree(list)).map((option) => option.label)).toEqual([
      'Téléphonie',
      'Téléphonie › Smartphones',
      'Téléphonie › Montres',
      'TV et son',
    ]);
  });
});

describe('isLeaf', () => {
  it('is true only without children', () => {
    expect(isLeaf(list, 'phone')).toBe(false);
    expect(isLeaf(list, 'iphone')).toBe(true);
  });
});

describe('moveChanges', () => {
  it('swaps the positions of two siblings', () => {
    expect(moveChanges(list, 'phone', 'down')).toEqual([
      { id: 'phone', position: 2 },
      { id: 'tv', position: 1 },
    ]);
  });

  it('does nothing at the ends of the list', () => {
    expect(moveChanges(list, 'phone', 'up')).toEqual([]);
    expect(moveChanges(list, 'tv', 'down')).toEqual([]);
    expect(moveChanges(list, 'unknown', 'up')).toEqual([]);
  });

  it('renumbers the siblings when positions are tied', () => {
    const tied = [
      category('a', 'A', null, 0),
      category('b', 'B', null, 0),
      category('c', 'C', null, 0),
    ];
    expect(moveChanges(tied, 'c', 'up')).toEqual([
      { id: 'c', position: 1 },
      { id: 'b', position: 2 },
    ]);
  });
});
