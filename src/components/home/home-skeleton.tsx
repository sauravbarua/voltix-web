import { ProductCardSkeleton } from '@/components/catalog/product-card-skeleton';
import { Skeleton } from '@/components/ui/skeleton';

const PLACEHOLDERS = [0, 1, 2, 3] as const;

function SkeletonRow() {
  return (
    <div>
      <Skeleton className="mb-5 h-9 w-56" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {PLACEHOLDERS.map((index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-14 lg:gap-20">
      <span className="sr-only">Chargement des produits…</span>
      <SkeletonRow />
      <SkeletonRow />
    </div>
  );
}
