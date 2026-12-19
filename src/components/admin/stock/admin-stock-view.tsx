'use client';

import { Boxes, History, PackagePlus, RefreshCw, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Pagination } from '@/components/catalog/pagination';
import { EmptyPanel } from '@/components/home/panels';
import { listInventory } from '@/features/admin/stock/api';
import { LEVEL_DOT, LEVEL_LABEL, LEVEL_TONE, stockLevel } from '@/features/admin/stock/format';
import { adminProductPath } from '@/features/admin/products/paths';
import { parseStockParams, STOCK_PAGE_SIZE, stockHref } from '@/features/admin/stock/query';
import type { InventoryPage, InventoryRow } from '@/features/admin/stock/schemas';
import { totalPagesOf } from '@/features/catalog/listing-query';
import { MovementsDialog } from './movements-dialog';
import { StockDialog } from './stock-dialog';

type Loaded =
  { key: string; status: 'ready'; data: InventoryPage } | { key: string; status: 'error' };

const TH = 'px-4 py-3 text-left text-sm font-semibold';

export function AdminStockView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lowOnly, page } = parseStockParams(searchParams);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [adjusting, setAdjusting] = useState<string | null>(null);
  const [history, setHistory] = useState<InventoryRow | null>(null);

  const key = `${page}|${lowOnly}|${attempt}`;
  const view = loaded && loaded.key === key ? loaded : null;
  const rows = view?.status === 'ready' ? view.data.items : [];

  useEffect(() => {
    const controller = new AbortController();
    listInventory({ page, lowOnly, signal: controller.signal })
      .then((data) => setLoaded({ key, status: 'ready', data }))
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ key, status: 'error' });
      });
    return () => controller.abort();
  }, [page, lowOnly, key]);

  const totalPages = view?.status === 'ready' ? totalPagesOf(view.data.total, STOCK_PAGE_SIZE) : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Stock</h1>
        <button
          type="button"
          disabled={rows.length === 0}
          onClick={() => setAdjusting(rows[0]?.variantId ?? null)}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-50"
        >
          <PackagePlus aria-hidden="true" className="size-4" />
          Réceptionner du stock
        </button>
      </div>

      <section className="rounded-lg border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <p className="text-sm text-muted">Une ligne par variante.</p>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={lowOnly}
              onChange={(event) =>
                router.replace(stockHref({ lowOnly: event.target.checked, page: 1 }))
              }
              className="size-4"
            />
            Stock faible uniquement
          </label>
        </div>

        {view === null ? (
          <div aria-busy="true" className="space-y-2 p-4">
            {[0, 1, 2, 3, 4].map((index) => (
              <div key={index} className="h-10 animate-pulse rounded-md bg-soft" />
            ))}
          </div>
        ) : view.status === 'error' ? (
          <div className="p-4">
            <EmptyPanel
              icon={TriangleAlert}
              title="Impossible de charger le stock"
              text="Réessayez dans un instant."
            >
              <button
                type="button"
                onClick={() => setAttempt((value) => value + 1)}
                className="inline-flex h-10 items-center gap-2 rounded-md border border-line px-4 text-sm font-semibold hover:bg-soft"
              >
                <RefreshCw aria-hidden="true" className="size-4" />
                Réessayer
              </button>
            </EmptyPanel>
          </div>
        ) : rows.length === 0 ? (
          <div className="p-4">
            <EmptyPanel
              icon={Boxes}
              title={lowOnly ? 'Aucune variante en stock faible' : 'Aucune variante en vente'}
              text={
                lowOnly
                  ? 'Tous les produits sont au-dessus de leur seuil.'
                  : 'Ajoutez des variantes à vos produits pour suivre leur stock.'
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-soft">
                <tr>
                  <th scope="col" className={TH}>
                    Produit
                  </th>
                  <th scope="col" className={TH}>
                    SKU
                  </th>
                  <th scope="col" className={TH}>
                    Disponible
                  </th>
                  <th scope="col" className={TH}>
                    Statut
                  </th>
                  <th scope="col" className={TH}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const level = stockLevel(row.stockAvailable);
                  return (
                    <tr key={row.variantId} className="border-t border-line text-sm">
                      <th scope="row" className="px-4 py-3 text-left font-semibold">
                        <Link href={adminProductPath(row.productId)} className="hover:underline">
                          {row.productName}
                        </Link>
                      </th>
                      <td className="px-4 py-3">{row.sku}</td>
                      <td className="px-4 py-3 font-semibold">{row.stockAvailable}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${LEVEL_TONE[level]}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`size-1.5 rounded-full ${LEVEL_DOT[level]}`}
                          />
                          {LEVEL_LABEL[level]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            aria-label={`Ajuster le stock de ${row.sku}`}
                            onClick={() => setAdjusting(row.variantId)}
                            className="inline-flex h-9 items-center rounded-md border border-line px-3 text-sm font-semibold hover:bg-soft"
                          >
                            Ajuster
                          </button>
                          <button
                            type="button"
                            aria-label={`Historique des mouvements de ${row.sku}`}
                            onClick={() => setHistory(row)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-sm font-semibold hover:bg-soft"
                          >
                            <History aria-hidden="true" className="size-4" />
                            Historique
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(target) => stockHref({ lowOnly, page: target })}
      />

      {adjusting !== null ? (
        <StockDialog
          rows={rows}
          initialVariantId={adjusting}
          onClose={() => setAdjusting(null)}
          onSaved={(stockAvailable) => {
            setAdjusting(null);
            setAttempt((value) => value + 1);
            toast.success(
              `Stock mis à jour : ${stockAvailable} disponible${stockAvailable > 1 ? 's' : ''}.`,
            );
          }}
        />
      ) : null}
      {history ? <MovementsDialog row={history} onClose={() => setHistory(null)} /> : null}
    </div>
  );
}
