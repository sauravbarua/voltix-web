'use client';

import {
  Boxes,
  FolderTree,
  LayoutDashboard,
  MessageSquare,
  Package,
  ShoppingBag,
  Tag,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { ADMIN_NAV, isCurrentAdminPath } from '@/features/admin/paths';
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

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <nav aria-label="Administration">
      <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {ADMIN_NAV.map((item) => {
          const Icon = ICONS[item.key];
          const current = isCurrentAdminPath(pathname, item.href);
          return (
            <li key={item.key} className="shrink-0">
              <Link
                href={item.href}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-full px-4 font-bold',
                  current ? 'bg-ink text-page' : 'hover:bg-soft',
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
