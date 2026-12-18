import { describe, expect, it } from 'vitest';
import { buildImageUrl } from './cloudinary';

describe('buildImageUrl', () => {
  it('builds an automatic-format delivery URL that never upscales or crops', () => {
    expect(buildImageUrl('demo', 'voltix/products/p1/img1', 640)).toBe(
      'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_640/voltix/products/p1/img1',
    );
  });

  it('rounds the width to whole pixels', () => {
    expect(buildImageUrl('demo', 'a/b', 639.6)).toContain(',w_640/');
  });

  it('encodes each path segment but keeps the slashes', () => {
    expect(buildImageUrl('demo', 'a b/c#d', 100)).toMatch(/,w_100\/a%20b\/c%23d$/);
  });

  it('encodes the cloud name', () => {
    expect(buildImageUrl('my cloud', 'a', 100)).toContain('/my%20cloud/image/upload/');
  });
});
