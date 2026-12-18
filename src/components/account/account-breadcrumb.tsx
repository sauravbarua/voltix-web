import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { routes } from '@/lib/routes';

export function AccountBreadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="Fil d’Ariane" className="mb-6 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li className="flex items-center gap-1.5">
          <Link href={routes.home} className="py-1 hover:text-accent">
            Accueil
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </li>
        <li className="flex items-center gap-1.5">
          <Link href={routes.account} className="py-1 hover:text-accent">
            Mon compte
          </Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </li>
        <li aria-current="page" className="font-bold text-ink">
          {current}
        </li>
      </ol>
    </nav>
  );
}
