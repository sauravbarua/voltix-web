'use client';

import { RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

/** Asks Next to render the current page again, which calls the API again. */
export function RetryButton() {
  const router = useRouter();

  return (
    <Button type="button" variant="dark" onClick={() => router.refresh()}>
      <RefreshCw className="size-5" aria-hidden="true" />
      Réessayer
    </Button>
  );
}
