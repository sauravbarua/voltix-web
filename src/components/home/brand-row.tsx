import { Tag } from 'lucide-react';
import Link from 'next/link';
import { EmptyPanel } from '@/components/home/panels';
import { SectionHeader } from '@/components/home/section-header';
import { BRANDS_PATH, brandPath } from '@/features/catalog/paths';
import type { BrandSummary } from '@/features/catalog/schemas';

interface BrandRowProps {
  brands: BrandSummary[];
}

export function BrandRow({ brands }: BrandRowProps) {
  return (
    <section aria-labelledby="h-brands" data-component="brand-row">
      <SectionHeader
        id="h-brands"
        title="Nos marques"
        href={BRANDS_PATH}
        linkLabel="Toutes les marques"
      />
      {brands.length === 0 ? (
        <EmptyPanel
          icon={Tag}
          title="Aucune marque pour le moment"
          text="Les marques partenaires seront bientôt affichées ici."
        />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {brands.map((brand) => (
            <li key={brand.id}>
              <Link
                href={brandPath(brand.slug)}
                aria-label={`Marque ${brand.name}`}
                className="flex min-h-20 items-center justify-center rounded-2xl border border-line bg-white px-3 font-display text-xl font-bold tracking-tight text-ink/80 transition hover:border-ink/40 hover:text-ink motion-reduce:transition-none"
              >
                {brand.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
