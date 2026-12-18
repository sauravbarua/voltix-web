import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Fil d’Ariane" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          if (isLast || !item.href) {
            return (
              <li key={item.label} aria-current="page" className="font-bold text-ink">
                {item.label}
              </li>
            );
          }
          return (
            <li key={item.label} className="flex items-center gap-1.5">
              <Link href={item.href} className="py-1 hover:text-accent">
                {item.label}
              </Link>
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
