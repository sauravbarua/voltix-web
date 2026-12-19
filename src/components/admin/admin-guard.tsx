'use client';

import { ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ensureSession, useSession } from '@/features/auth/session';
import { routes } from '@/lib/routes';

export function AdminGuard({ children }: { children: ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    void ensureSession();
  }, []);

  useEffect(() => {
    if (session.status === 'out') {
      router.replace(`${routes.login}?next=${encodeURIComponent(pathname)}`);
    }
  }, [session.status, pathname, router]);

  if (session.status === 'user' && session.user.role === 'ADMIN') return <>{children}</>;

  if (session.status === 'user') {
    return (
      <main
        id="contenu"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-12 sm:px-6"
      >
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-white px-6 py-12 text-center"
        >
          <div className="flex size-20 items-center justify-center rounded-2xl bg-bad-bg text-bad-ink">
            <ShieldAlert className="size-9" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold">Accès refusé</h1>
          <p className="max-w-md text-muted">Cette section est réservée aux administrateurs.</p>
          <Button asChild variant="dark">
            <Link href={routes.home}>Retour à l’accueil</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main
      id="contenu"
      tabIndex={-1}
      role="status"
      aria-label="Chargement de l’administration"
      className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-4 px-4 py-12 sm:px-6"
    >
      <Skeleton className="h-10 w-1/3" />
      <Skeleton className="h-72 w-full rounded-2xl" />
    </main>
  );
}
