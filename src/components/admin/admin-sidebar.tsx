'use client';

import {
  Boxes,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  ShoppingBag,
  Store,
  Tag,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { ADMIN_NAV, isCurrentAdminPath } from '@/features/admin/paths';
import { endSession } from '@/features/auth/session';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';

const ICONS: Record<(typeof ADMIN_NAV)[number]['key'], LucideIcon> = {
  dashboard: LayoutDashboard,
  products: Package,
  categories: FolderTree,
  brands: Tag,
  stock: Boxes,
  orders: ShoppingBag,
  reviews: MessageSquare,
};

const ITEM =
  'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-[15px] font-bold';
const IDLE = 'text-[#C9CCD2] hover:bg-white/8 hover:text-white';
const CURRENT = 'bg-white/12 text-white shadow-[inset_3px_0_0_var(--color-accent)]';

interface AdminSidebarContentProps {
  /** Called when a link is followed, so the drawer can close itself. */
  onNavigate?: () => void;
}

export function AdminSidebarContent({ onNavigate }: AdminSidebarContentProps) {
  const pathname = usePathname();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    try {
      await endSession();
      // A full load, so the admin guard's own redirect to the login page does not win.
      window.location.assign(routes.home);
    } catch {
      setSigningOut(false);
    }
  }

  return (
    <div className="flex min-h-full flex-col gap-6 p-4">
      <Link
        href={routes.admin}
        onClick={onNavigate}
        aria-label="Voltix, administration"
        className="px-2 pt-1 font-display text-2xl font-extrabold text-white"
      >
        Voltix<span className="text-accent">.</span>{' '}
        <span className="ml-1 rounded bg-white/15 px-1.5 py-0.5 align-middle font-sans text-[11px] font-bold uppercase tracking-wide">
          Admin
        </span>
      </Link>

      <nav aria-label="Administration" className="flex flex-col gap-1">
        {ADMIN_NAV.map((item) => {
          const Icon = ICONS[item.key];
          const current = isCurrentAdminPath(pathname, item.href);
          return (
            <Link
              key={item.key}
              href={item.href}
              onClick={onNavigate}
              aria-current={current ? 'page' : undefined}
              className={cn(ITEM, current ? CURRENT : IDLE)}
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-1 border-t border-white/15 pt-4">
        <Link href={routes.home} className={cn(ITEM, IDLE)}>
          <Store className="size-5 shrink-0" aria-hidden="true" />
          Voir la boutique
        </Link>
        <button
          type="button"
          disabled={signingOut}
          onClick={() => void signOut()}
          className={cn(ITEM, IDLE, 'disabled:opacity-60')}
        >
          <LogOut className="size-5 shrink-0" aria-hidden="true" />
          Déconnexion
        </button>
      </div>
    </div>
  );
}
