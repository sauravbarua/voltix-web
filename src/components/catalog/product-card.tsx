import { Package } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Price } from '@/components/catalog/price';
import { Rating } from '@/components/catalog/rating';
import { StockBadge } from '@/components/catalog/stock-badge';
import { CompareToggle } from '@/components/compare/compare-toggle';
import { Button } from '@/components/ui/button';
import { brandPath, productPath } from '@/features/catalog/paths';
import type { ProductCardData } from '@/features/catalog/schemas';
import { imageUrl } from '@/lib/cloudinary';
import { discountPercent } from '@/lib/format';

const IMAGE_WIDTH = 640;
const IMAGE_SIZES = '(min-width: 1024px) 22vw, (min-width: 640px) 44vw, 72vw';

interface ProductCardProps {
  product: ProductCardData;
}

export function ProductCard({ product }: ProductCardProps) {
  const { name, brand, image, availability } = product;
  const href = productPath(product.slug);
  const discount = discountPercent(product.priceFromCents, product.compareAtFromCents);
  const isNew = product.badges.includes('NEW');
  const src = image === null ? undefined : imageUrl(image.publicId, IMAGE_WIDTH);

  return (
    <article
      className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-white p-3 transition hover:border-ink/40 motion-reduce:transition-none"
      data-component="product-card"
      data-product={product.slug}
    >
      {/* The title below is the accessible link; this one only widens the click target. */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-square overflow-hidden rounded-xl bg-white"
      >
        {image !== null && src !== undefined ? (
          <Image
            src={src}
            alt={image.alt}
            fill
            unoptimized
            sizes={IMAGE_SIZES}
            className="object-contain p-2 transition duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div
            className="flex size-full items-center justify-center bg-soft text-ink/60"
            role="img"
            aria-label={name}
          >
            <Package className="size-10" aria-hidden="true" />
          </div>
        )}
        {discount !== null ? (
          <span className="absolute left-2 top-2 rounded-md bg-accent px-2 py-1 text-xs font-bold text-white">
            {`\u2212${discount}\u00a0%`}
          </span>
        ) : null}
        {isNew ? (
          <span className="absolute right-2 top-2 rounded-md bg-ink px-2 py-1 text-xs font-bold text-page">
            Nouveau
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5">
        <p className="text-sm font-bold text-muted">
          <Link href={brandPath(brand.slug)} className="hover:text-accent">
            {brand.name}
          </Link>
        </p>
        <h3 className="font-sans text-[15px] font-bold leading-snug tracking-normal">
          <Link href={href} className="line-clamp-3 hover:text-accent">
            {name}
          </Link>
        </h3>
        <Rating average={product.rating.average} count={product.rating.count} />
        <div className="mt-auto pt-1">
          <Price
            cents={product.priceFromCents}
            compareAtCents={product.compareAtFromCents}
            from={product.hasMultiplePrices}
          />
        </div>
        <div className="pt-1">
          <StockBadge availability={availability} lowStockQuantity={product.lowStockQuantity} />
        </div>
      </div>

      {availability === 'OUT_OF_STOCK' ? (
        <Button variant="outline" size="sm" disabled className="w-full">
          Indisponible
        </Button>
      ) : (
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link href={href}>
            {product.hasMultiplePrices ? 'Choisir une option' : 'Voir le produit'}
          </Link>
        </Button>
      )}
      <CompareToggle slug={product.slug} name={name} />
    </article>
  );
}
