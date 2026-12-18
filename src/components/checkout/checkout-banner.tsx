import { Info, TriangleAlert } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import type { CheckoutBanner } from '@/features/checkout/errors';
import { routes } from '@/lib/routes';

interface CheckoutBannerViewProps {
  banner: CheckoutBanner;
  onRetry: () => void;
}

const TONES: Record<CheckoutBanner['kind'], string> = {
  unverified: 'bg-warn-bg text-warn-ink',
  stock: 'bg-bad-bg text-bad-ink',
  empty: 'bg-bad-bg text-bad-ink',
  payment: 'bg-bad-bg text-bad-ink',
  generic: 'bg-bad-bg text-bad-ink',
  auth: 'bg-bad-bg text-bad-ink',
  pending: 'bg-soft text-ink',
};

export function CheckoutBannerView({ banner, onRetry }: CheckoutBannerViewProps) {
  const Icon = banner.kind === 'pending' ? Info : TriangleAlert;
  return (
    <div
      role={banner.kind === 'pending' ? 'status' : 'alert'}
      className={`flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium ${TONES[banner.kind]}`}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      <p className="min-w-0 flex-1">{banner.message}</p>
      {banner.kind === 'unverified' ? (
        <Button asChild variant="outline" size="sm">
          <Link href={routes.verifyEmail}>Vérifier mon e-mail</Link>
        </Button>
      ) : null}
      {banner.kind === 'stock' || banner.kind === 'empty' ? (
        <Button asChild variant="outline" size="sm">
          <Link href={routes.cart}>Retour au panier</Link>
        </Button>
      ) : null}
      {banner.kind === 'payment' || banner.kind === 'pending' || banner.kind === 'generic' ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Réessayer
        </Button>
      ) : null}
    </div>
  );
}
