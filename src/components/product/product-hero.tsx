'use client';

import { ShieldCheck, ShoppingCart, Truck, Undo2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Price } from '@/components/catalog/price';
import { Rating } from '@/components/catalog/rating';
import { StockBadge } from '@/components/catalog/stock-badge';
import { ProductGallery, type ImageUrls } from '@/components/product/product-gallery';
import { QuantityField } from '@/components/product/quantity-field';
import { VariantPicker } from '@/components/product/variant-picker';
import { Button } from '@/components/ui/button';
import { brandPath } from '@/features/catalog/paths';
import type { ProductDetail } from '@/features/catalog/product-schemas';
import {
  defaultVariant,
  findVariant,
  initialSelection,
  selectValue,
  variantImages,
  type Selection,
} from '@/features/catalog/variant-selection';
import { formatEuros } from '@/lib/format';

/** Phase 5 turns this into the real add-to-cart button. */
function AddToCartButton({ className }: { className?: string }) {
  return (
    <Button type="button" disabled className={className}>
      <ShoppingCart className="size-5" aria-hidden="true" />
      Ajouter au panier
    </Button>
  );
}

interface ProductHeroProps {
  detail: ProductDetail;
  imageUrls: ImageUrls;
}

export function ProductHero({ detail, imageUrls }: ProductHeroProps) {
  const [selection, setSelection] = useState<Selection>(() => initialSelection(detail));
  const [quantity, setQuantity] = useState(1);
  const variant = findVariant(detail, selection) ?? defaultVariant(detail);
  if (variant === null) return null;

  const images = variantImages(detail, variant);

  return (
    <div className="grid gap-8 lg:grid-cols-[58fr_42fr] lg:gap-12">
      <ProductGallery key={variant.id} images={images} imageUrls={imageUrls} name={detail.name} />

      <div className="flex flex-col gap-5 lg:sticky lg:top-40 lg:self-start">
        <div>
          <p>
            <Link
              href={brandPath(detail.brand.slug)}
              className="font-bold text-muted underline-offset-4 hover:text-accent hover:underline"
            >
              {detail.brand.name}
            </Link>
          </p>
          <h1 className="mt-1 text-3xl font-bold lg:text-4xl">{detail.name}</h1>
          <div className="mt-2">
            <Rating average={detail.rating.average} count={detail.rating.count} />
          </div>
        </div>

        <p className="text-muted">{detail.shortDescription}</p>

        <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()}>
          <VariantPicker
            detail={detail}
            selection={selection}
            onSelect={(axisKey, value) =>
              setSelection(selectValue(detail, selection, axisKey, value))
            }
          />
          <div>
            <Price cents={variant.priceCents} compareAtCents={variant.compareAtPriceCents} />
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <StockBadge
                availability={variant.availability}
                lowStockQuantity={variant.lowStockQuantity}
              />
              <span className="text-[13px] text-muted">Référence : {variant.sku}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-start gap-3">
            <QuantityField value={quantity} onChange={setQuantity} />
            <AddToCartButton className="min-w-0 flex-1 !min-h-14 text-lg" />
          </div>
          <p className="text-[13px] text-muted">L’ajout au panier sera disponible prochainement.</p>
        </form>

        <ul className="divide-y divide-line rounded-2xl border border-line bg-white text-sm">
          <li className="flex items-start gap-3 p-4">
            <Truck className="size-5 shrink-0" aria-hidden="true" />
            <span>
              <strong>Livraison 4,90&nbsp;€</strong>, offerte dès 50&nbsp;€ d’achat.
            </span>
          </li>
          <li className="flex items-start gap-3 p-4">
            <Undo2 className="size-5 shrink-0" aria-hidden="true" />
            <span>
              <strong>Retours sous 14 jours</strong>, sans justificatif.
            </span>
          </li>
          <li className="flex items-start gap-3 p-4">
            <ShieldCheck className="size-5 shrink-0" aria-hidden="true" />
            <span>
              <strong>Paiement sécurisé</strong> par Stripe.
            </span>
          </li>
        </ul>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-page/95 px-4 py-3 shadow-[0_-4px_16px_rgba(17,20,24,0.08)] backdrop-blur lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-[13px] text-muted">{detail.name}</p>
          <p className="font-display text-xl font-extrabold">{formatEuros(variant.priceCents)}</p>
        </div>
        <AddToCartButton className="flex-1" />
      </div>
    </div>
  );
}
