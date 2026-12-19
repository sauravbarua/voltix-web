import Link from 'next/link';
import { LEVEL_DOT, LEVEL_TONE, stockLevel } from '@/features/admin/stock/format';
import { stockHref } from '@/features/admin/stock/query';
import type { InventoryPage } from '@/features/admin/stock/schemas';

const SHOWN = 5;

interface LowStockCardProps {
  count: number;
  /** Null when the list could not be loaded. */
  list: InventoryPage | null;
}

export function LowStockCard({ count, list }: LowStockCardProps) {
  const rows = list ? list.items.slice(0, SHOWN) : [];
  return (
    <section className="rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
        <h2 className="text-xl font-bold">Stock faible</h2>
        <Link
          href={stockHref({ lowOnly: true, page: 1 })}
          className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4 hover:text-accent"
        >
          Voir le stock
        </Link>
      </div>
      {list === null ? (
        <p className="p-5 text-sm text-muted">
          {count} variante{count > 1 ? 's' : ''} au niveau du seuil ou en dessous.
        </p>
      ) : rows.length === 0 ? (
        <p className="p-5 text-sm text-muted">Aucune variante en stock faible.</p>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map((row) => {
            const level = stockLevel(row.stockAvailable);
            return (
              <li key={row.variantId} className="flex items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{row.productName}</p>
                  <p className="text-[13px] text-muted">{row.sku}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-bold ${LEVEL_TONE[level]}`}
                >
                  <span className={`size-2 rounded-full ${LEVEL_DOT[level]}`} aria-hidden="true" />
                  {level === 'OUT' ? 'Épuisé' : `${row.stockAvailable} dispo.`}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
