'use client';

import { ExternalLink, Menu } from 'lucide-react';
import Link from 'next/link';

import { displayName, initials } from '@/features/admin/identity';
import { routes } from '@/lib/routes';

interface AdminTopbarProps {
  firstName: string | null | undefined;
  lastName: string | null | undefined;
  onOpenMenu: () => void;
  /** Receives the element where pages put their label (see AdminBreadcrumb). */
  crumbRef: (element: HTMLElement | null) => void;
}

export function AdminTopbar({ firstName, lastName, onOpenMenu, crumbRef }: AdminTopbarProps) {
  const name = displayName(firstName, lastName);

  return (
    <header className="sticky top-0 z-40 flex min-h-16 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-8">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Ouvrir le menu"
        aria-haspopup="dialog"
        className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-soft lg:hidden"
      >
        <Menu className="size-6" aria-hidden="true" />
      </button>

      <nav aria-label="Fil d’Ariane" className="min-w-0 flex-1 text-sm">
        <ol className="flex items-center gap-1.5">
          <li className="hidden text-muted sm:block">
            <Link href={routes.admin} className="hover:underline">
              Administration
            </Link>
          </li>
          <li className="hidden text-muted sm:block" aria-hidden="true">
            /
          </li>
          <li ref={crumbRef} aria-current="page" className="truncate font-bold" />
        </ol>
      </nav>

      <Link
        href={routes.home}
        className="hidden min-h-11 items-center gap-2 rounded-full border-[1.5px] border-ink/30 px-4 text-sm font-bold hover:border-ink sm:inline-flex"
      >
        <ExternalLink className="size-4" aria-hidden="true" />
        Voir la boutique
      </Link>

      <div className="flex items-center gap-2">
        <span
          className="flex size-10 items-center justify-center rounded-full bg-ink text-sm font-bold text-page"
          aria-hidden="true"
        >
          {initials(firstName, lastName)}
        </span>
        <span className="hidden text-sm leading-tight md:block">
          {name !== '' ? <span className="block font-bold">{name}</span> : null}
          <span className="text-[13px] text-muted">Administrateur</span>
        </span>
      </div>
    </header>
  );
}
