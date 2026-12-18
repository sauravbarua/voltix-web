import Link from 'next/link';
import { BrandMark } from '@/components/catalog/brand-mark';
import { brandPath } from '@/features/catalog/paths';
import type { BrandSummary } from '@/features/catalog/schemas';
import { cn } from '@/lib/utils';

const TONES = ['bg-tone-1', 'bg-tone-2', 'bg-tone-3', 'bg-tone-4', 'bg-tone-5'] as const;

export function BrandTile({ brand, index }: { brand: BrandSummary; index: number }) {
  return (
    <Link
      href={brandPath(brand.slug)}
      className="group flex h-full flex-col items-center gap-3 rounded-2xl border border-line bg-white p-5 text-center transition hover:border-ink/40 motion-reduce:transition-none"
    >
      <span
        className={cn(
          'relative flex h-20 w-full items-center justify-center overflow-hidden rounded-xl',
          TONES[index % TONES.length],
        )}
      >
        <BrandMark name={brand.name} logo={brand.logo} width={240} />
      </span>
      <span className="font-bold">{brand.name}</span>
      <span className="text-sm text-muted">
        {brand.productCount} produit{brand.productCount > 1 ? 's' : ''}
      </span>
    </Link>
  );
}
