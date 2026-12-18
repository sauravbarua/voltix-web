import { Skeleton } from '@/components/ui/skeleton';

export function ProductCardSkeleton() {
  return (
    <div
      className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-3"
      aria-hidden="true"
    >
      <Skeleton className="aspect-square" />
      <Skeleton className="h-3.5 w-1/3" />
      <Skeleton className="h-5 w-4/5" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-6 w-2/5" />
      <Skeleton className="h-11 rounded-full" />
    </div>
  );
}
