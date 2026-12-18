import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { envSchema, parseEnv } from './env';

describe('parseEnv', () => {
  it('accepts valid URLs and trims trailing slashes', () => {
    expect(
      parseEnv({ API_URL: 'http://localhost:4000/', SITE_URL: 'http://localhost:3000' }),
    ).toEqual({ API_URL: 'http://localhost:4000', SITE_URL: 'http://localhost:3000' });
  });

  it('names the variable that is missing', () => {
    expect(() => parseEnv({ SITE_URL: 'http://localhost:3000' })).toThrow(/API_URL/);
  });

  it('rejects a value that is not a URL', () => {
    expect(() => parseEnv({ API_URL: 'not a url', SITE_URL: 'http://localhost:3000' })).toThrow(
      /API_URL/,
    );
  });

  it('lists the same variables in .env.example', () => {
    const example = readFileSync(new URL('../../.env.example', import.meta.url), 'utf8');
    const names = example
      .split('\n')
      .map((line) => /^([A-Z][A-Z0-9_]*)=/.exec(line)?.[1])
      .filter((name): name is string => name !== undefined);

    expect(names.sort()).toEqual(Object.keys(envSchema.shape).sort());
  });
});

describe('CLOUDINARY_CLOUD_NAME', () => {
  const base = { API_URL: 'http://localhost:4000', SITE_URL: 'http://localhost:3000' };

  it('is optional', () => {
    expect(parseEnv(base).CLOUDINARY_CLOUD_NAME).toBeUndefined();
  });

  it('treats an empty value as not set', () => {
    expect(
      parseEnv({ ...base, CLOUDINARY_CLOUD_NAME: '  ' }).CLOUDINARY_CLOUD_NAME,
    ).toBeUndefined();
  });

  it('keeps a trimmed cloud name', () => {
    expect(parseEnv({ ...base, CLOUDINARY_CLOUD_NAME: ' demo ' }).CLOUDINARY_CLOUD_NAME).toBe(
      'demo',
    );
  });
});
