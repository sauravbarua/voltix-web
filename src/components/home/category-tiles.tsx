import {
  Cable,
  Gamepad2,
  Headphones,
  House,
  Laptop,
  Package,
  Smartphone,
  Tablet,
  Tv,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { categoryPath } from '@/features/catalog/paths';
import type { CategorySummary } from '@/features/catalog/schemas';
import { cn } from '@/lib/utils';

const ICONS: Record<string, LucideIcon> = {
  smartphones: Smartphone,
  'ordinateurs-portables': Laptop,
  tablettes: Tablet,
  'televiseurs-et-ecrans': Tv,
  audio: Headphones,
  gaming: Gamepad2,
  'maison-connectee': House,
  accessoires: Cable,
};

const TONES = ['bg-tone-1', 'bg-tone-2', 'bg-tone-3', 'bg-tone-4', 'bg-tone-5'];

function toneFor(index: number): string {
  return TONES[index % TONES.length] ?? 'bg-tone-1';
}

function countLabel(count: number): string {
  return `${count} ${count > 1 ? 'produits' : 'produit'}`;
}

interface CategoryTilesProps {
  categories: CategorySummary[];
}

export function CategoryTiles({ categories }: CategoryTilesProps) {
  if (categories.length === 0) return null;

  return (
    <section aria-labelledby="h-cat" data-component="category-tiles">
      <h2 id="h-cat" className="mb-5 text-3xl font-bold lg:text-4xl">
        Nos catégories
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
        {categories.map((category, index) => {
          const Icon = ICONS[category.slug] ?? Package;
          return (
            <li key={category.id}>
              <Link
                href={categoryPath(category.slug)}
                className="group flex h-full flex-col items-center gap-3 rounded-2xl border border-line bg-white p-5 text-center transition hover:border-ink/40 motion-reduce:transition-none"
              >
                <span
                  className={cn(
                    'flex size-16 items-center justify-center rounded-2xl transition group-hover:scale-105 motion-reduce:transition-none',
                    toneFor(index),
                  )}
                >
                  <Icon className="size-8" aria-hidden="true" />
                </span>
                <span className="font-bold">{category.name}</span>
                <span className="text-[13px] text-muted">{countLabel(category.productCount)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
