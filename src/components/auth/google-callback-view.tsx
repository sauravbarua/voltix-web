'use client';

import { RefreshCw, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ResultCard } from '@/components/auth/auth-card';
import { Button } from '@/components/ui/button';
import { finishGoogle } from '@/features/auth/api';
import { fieldErrorsFromApi } from '@/features/auth/error-messages';
import { setSessionUser } from '@/features/auth/session';
import { useGoogleSignIn } from '@/features/auth/use-google-sign-in';
import { routes } from '@/lib/routes';

type View = 'loading' | 'error' | 'terms';

interface GoogleCallbackViewProps {
  code?: string | undefined;
  state?: string | undefined;
  /** Google sends `error` (for example access_denied) when the visitor refuses. */
  error?: string | undefined;
}

export function GoogleCallbackView({ code, state, error }: GoogleCallbackViewProps) {
  const router = useRouter();
  const unusable = Boolean(error) || !code || !state;
  const [view, setView] = useState<View>(unusable ? 'error' : 'loading');
  const started = useRef(false);
  const retry = useGoogleSignIn(false);

  useEffect(() => {
    if (unusable || started.current || !code || !state) return;
    // The code works once: a second call (React strict mode) must not be sent.
    started.current = true;
    finishGoogle(code, state)
      .then(({ user }) => {
        setSessionUser(user);
        router.replace(routes.home);
      })
      .catch((failure: unknown) => {
        setView(fieldErrorsFromApi(failure).acceptsTerms ? 'terms' : 'error');
      });
  }, [unusable, code, state, router]);

  if (view === 'loading') {
    return (
      <div className="w-full max-w-[460px] rounded-3xl border border-line bg-white p-6 sm:p-8">
        <div role="status" className="flex flex-col items-center gap-4 text-center">
          <span
            className="size-10 animate-spin rounded-full border-4 border-ink/20 border-t-accent motion-reduce:animate-none"
            aria-hidden="true"
          />
          <h1 className="text-3xl font-bold">Connexion en cours...</h1>
          <p className="text-muted">
            Nous finalisons votre connexion avec Google. Ne fermez pas cette page.
          </p>
        </div>
      </div>
    );
  }

  if (view === 'terms') {
    return (
      <ResultCard icon={TriangleAlert} tone="bad" title="Conditions non acceptées">
        <p className="text-muted">Vous devez accepter les conditions pour créer un compte.</p>
        <Button asChild className="w-full">
          <Link href={routes.register}>Créer un compte</Link>
        </Button>
        <Button asChild variant="outline" className="w-full">
          <Link href={routes.login}>Retour à la connexion</Link>
        </Button>
      </ResultCard>
    );
  }

  return (
    <ResultCard icon={TriangleAlert} tone="bad" title="La connexion avec Google a échoué">
      <p className="text-muted">
        Nous n’avons pas pu vous connecter. Le lien a peut-être expiré, ou vous avez refusé
        l’autorisation.
      </p>
      <Button
        type="button"
        className="w-full"
        loading={retry.pending}
        onClick={() => void retry.start()}
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        Réessayer
      </Button>
      <Button asChild variant="outline" className="w-full">
        <Link href={routes.login}>Retour à la connexion</Link>
      </Button>
    </ResultCard>
  );
}
