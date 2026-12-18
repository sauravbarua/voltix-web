'use client';

import { RefreshCw, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { routes } from '@/lib/routes';

interface ErrorViewProps {
  /** Reference printed so a visitor can quote it when contacting us. */
  digest?: string | undefined;
  onRetry: () => void;
}

export function ErrorView({ digest, onRetry }: ErrorViewProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-1 items-center justify-center px-4 py-12 sm:px-6">
      <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
        <div
          className="bg-tone-1 flex aspect-[4/3] w-full max-w-md items-center justify-center rounded-3xl"
          role="img"
          aria-label="Erreur"
        >
          <TriangleAlert className="size-24" aria-hidden="true" />
        </div>
        <h1 className="text-4xl font-bold">Une erreur est survenue</h1>
        <p className="max-w-md text-muted">
          Un problème est survenu de notre côté. Réessayez dans quelques instants.
          {digest
            ? ' Si le problème continue, contactez-nous en indiquant la référence ci-dessous.'
            : ''}
        </p>
        {digest ? (
          <p className="rounded-lg bg-soft px-3 py-1.5 font-mono text-sm">Référence : {digest}</p>
        ) : null}
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={onRetry}>
            <RefreshCw className="size-5" aria-hidden="true" />
            Réessayer
          </Button>
          <Button asChild variant="outline">
            <a href={routes.home}>Retour à l’accueil</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
