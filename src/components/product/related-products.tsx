import { ProductCard } from '@/components/catalog/product-card';
import type { ProductCardData } from '@/features/catalog/schemas';

export function RelatedProducts({ products }: { products: ProductCardData[] }) {
  if (products.length === 0) return null;

  return (
    <section className="mt-14" aria-labelledby="h-sim">
      <h2 id="h-sim" className="mb-5 text-3xl font-bold">
        Produits similaires
      </h2>
      <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible">
        {products.map((product) => (
          <li key={product.id} className="w-[72%] shrink-0 snap-start sm:w-[44%] lg:w-auto">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
