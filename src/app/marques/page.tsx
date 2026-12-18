import { Tag } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Breadcrumb } from '@/components/catalog/breadcrumb';
import { BrandTile } from '@/components/catalog/brand-tile';
import { PageShell } from '@/components/catalog/page-shell';
import { EmptyPanel, ErrorPanel } from '@/components/home/panels';
import { Button } from '@/components/ui/button';
import { getBrands } from '@/features/catalog/api';
import type { BrandSummary } from '@/features/catalog/schemas';
import { ApiError } from '@/lib/api/errors';

export const metadata: Metadata = {
  title: 'Toutes les marques',
  description: 'Retrouvez toutes les marques disponibles sur Voltix.',
};

async function loadBrands(): Promise<BrandSummary[] | null> {
  try {
    return (await getBrands()).items;
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
}

export default async function BrandsPage() {
  // Rendered per request, so `next build` never calls the API.
  await connection();
  const brands = await loadBrands();

  return (
    <PageShell>
      <Breadcrumb items={[{ label: 'Accueil', href: '/' }, { label: 'Marques' }]} />
      <h1 className="mb-6 mt-4 text-4xl font-bold lg:text-[40px]">Toutes les marques</h1>
      {brands === null ? (
        <ErrorPanel title="Impossible de charger les marques" text="Réessayez dans un instant." />
      ) : brands.length === 0 ? (
        <EmptyPanel
          icon={Tag}
          title="Aucune marque disponible"
          text="Les marques partenaires seront bientôt affichées ici."
        >
          <Button asChild variant="outline">
            <Link href="/">Retour à l’accueil</Link>
          </Button>
        </EmptyPanel>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {brands.map((brand, index) => (
            <li key={brand.id}>
              <BrandTile brand={brand} index={index} />
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
