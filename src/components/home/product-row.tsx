import Link from 'next/link';
import { ProductCard } from '@/components/catalog/product-card';
import { EmptyPanel } from '@/components/home/panels';
import { SectionHeader } from '@/components/home/section-header';
import { Button } from '@/components/ui/button';
import { CATALOG_PATH } from '@/features/catalog/paths';
import type { ProductCardData } from '@/features/catalog/schemas';

interface ProductRowProps {
  id: string;
  title: string;
  href: string;
  products: ProductCardData[];
}

export function ProductRow({ id, title, href, products }: ProductRowProps) {
  return (
    <section aria-labelledby={id} data-component="product-row">
      <SectionHeader id={id} title={title} href={href} />
      {products.length === 0 ? (
        <EmptyPanel
          title="Aucun produit pour le moment"
          text="Revenez bientôt, de nouveaux produits arrivent chaque semaine."
        >
          <Button asChild variant="outline">
            <Link href={CATALOG_PATH}>Voir tout le catalogue</Link>
          </Button>
        </EmptyPanel>
      ) : (
        <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
          {products.map((product) => (
            <li key={product.id} className="w-[72%] shrink-0 snap-start sm:w-[44%] lg:w-auto">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
