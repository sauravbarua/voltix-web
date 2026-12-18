'use client';

import { LogOut, MapPin, ShoppingBag, Star, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { endSession } from '@/features/auth/session';
import { routes } from '@/lib/routes';

const LINKS = [
  { href: routes.account, label: 'Profil', Icon: User },
  { href: routes.orders, label: 'Commandes', Icon: ShoppingBag },
  { href: routes.addresses, label: 'Adresses', Icon: MapPin },
  { href: routes.reviews, label: 'Avis', Icon: Star },
] as const;

const ITEM = 'flex min-h-11 items-center gap-3 rounded-full px-4 font-bold';

export function AccountSidebar() {
  const pathname = usePathname();
  const { replace } = useRouter();
  return (
    <aside className="lg:sticky lg:top-40 lg:self-start">
      <nav aria-label="Compte">
        <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
          {LINKS.map(({ href, label, Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`${ITEM} ${active ? 'bg-ink text-page' : 'hover:bg-soft'}`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
          <li className="shrink-0">
            <button
              type="button"
              className={`${ITEM} hover:bg-soft`}
              onClick={() => {
                void endSession().then(() => replace(routes.home));
              }}
            >
              <LogOut className="size-5" aria-hidden="true" />
              Déconnexion
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
