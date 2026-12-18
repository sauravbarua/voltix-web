import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const root = new URL('../', import.meta.url);
const readText = (name: string): string => readFileSync(new URL(name, root), 'utf8');

interface PackageJson {
  packageManager?: string;
  engines?: { node?: string };
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

const pkg = JSON.parse(readText('package.json')) as PackageJson;

describe('project pins', () => {
  it('pins every dependency to an exact version', () => {
    const all = { ...pkg.dependencies, ...pkg.devDependencies };
    const ranges = Object.entries(all).filter(
      ([, version]) => !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version),
    );

    expect(Object.keys(all).length).toBeGreaterThan(0);
    expect(ranges).toEqual([]);
  });

  it('keeps engines.node equal to .nvmrc', () => {
    expect(pkg.engines?.node).toBe(readText('.nvmrc').trim());
  });

  it('pins the package manager to an exact pnpm version', () => {
    expect(pkg.packageManager).toMatch(/^pnpm@\d+\.\d+\.\d+$/);
  });

  it('keeps pnpm strict about exact versions and the engine', () => {
    const workspace = readText('pnpm-workspace.yaml');

    expect(workspace).toContain('saveExact: true');
    expect(workspace).toContain('engineStrict: true');
  });
});
