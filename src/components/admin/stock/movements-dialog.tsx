'use client';

import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useState } from 'react';
import { listMovements } from '@/features/admin/stock/api';
import { formatDateTime, MOVEMENT_LABEL, signed } from '@/features/admin/stock/format';
import { adminOrderPath } from '@/features/admin/stock/paths';
import { STOCK_PAGE_SIZE } from '@/features/admin/stock/query';
import type { InventoryRow, MovementPage } from '@/features/admin/stock/schemas';
import { totalPagesOf } from '@/features/catalog/listing-query';
import { Modal } from './modal';

type Loaded =
  { key: string; status: 'ready'; data: MovementPage } | { key: string; status: 'error' };

interface MovementsDialogProps {
  row: InventoryRow;
  onClose: () => void;
}

const PAGER =
  'inline-flex h-9 items-center gap-1 rounded-md border border-line px-3 text-sm font-semibold hover:bg-soft disabled:opacity-50';

export function MovementsDialog({ row, onClose }: MovementsDialogProps) {
  const titleId = useId();
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const key = `${row.variantId}|${page}|${attempt}`;
  const view = loaded && loaded.key === key ? loaded : null;

  useEffect(() => {
    const controller = new AbortController();
    listMovements(row.variantId, { page, signal: controller.signal })
      .then((data) => setLoaded({ key, status: 'ready', data }))
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ key, status: 'error' });
      });
    return () => controller.abort();
  }, [row.variantId, page, key]);

  const totalPages = view?.status === 'ready' ? totalPagesOf(view.data.total, STOCK_PAGE_SIZE) : 1;

  return (
    <Modal
      titleId={titleId}
      title="Historique des mouvements"
      subtitle={`Variante ${row.sku} · ${row.productName}`}
      wide
      onClose={onClose}
    >
      <div className="mt-4">
        {view === null ? (
          <div aria-busy="true" className="space-y-2">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="h-9 animate-pulse rounded-md bg-soft" />
            ))}
          </div>
        ) : view.status === 'error' ? (
          <div role="alert" className="rounded-md bg-bad-bg p-4 text-sm text-bad-ink">
            <p className="font-semibold">Impossible de charger l’historique</p>
            <button
              type="button"
              onClick={() => setAttempt((value) => value + 1)}
              className="mt-2 font-semibold underline"
            >
              Réessayer
            </button>
          </div>
        ) : view.data.items.length === 0 ? (
          <p className="text-sm text-muted">Aucun mouvement pour cette variante.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Date
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Type
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Quantité
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Commande
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Auteur
                  </th>
                </tr>
              </thead>
              <tbody>
                {view.data.items.map((movement) => (
                  <tr key={movement.id} className="border-t border-line align-top">
                    <td className="py-2 pr-3 whitespace-nowrap">
                      {formatDateTime(movement.createdAt)}
                    </td>
                    <td className="py-2 pr-3">
                      {MOVEMENT_LABEL[movement.type]}
                      {movement.reason ? (
                        <p className="text-xs text-muted">{movement.reason}</p>
                      ) : null}
                    </td>
                    <td className="py-2 pr-3 whitespace-nowrap font-semibold">
                      {movement.delta >= 0 ? (
                        <ArrowUp aria-hidden="true" className="mr-1 inline size-4 text-ok-ink" />
                      ) : (
                        <ArrowDown aria-hidden="true" className="mr-1 inline size-4 text-bad-ink" />
                      )}
                      {signed(movement.delta)}
                    </td>
                    <td className="py-2 pr-3">
                      {movement.orderId ? (
                        <Link href={adminOrderPath(movement.orderId)} className="underline">
                          Voir la commande
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-2">{movement.actorUserId ? 'Administrateur' : 'Système'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{STOCK_PAGE_SIZE} mouvements par page.</p>
        {totalPages > 1 ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
              className={PAGER}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
              Précédent
            </button>
            <span className="text-sm">
              Page {page} sur {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((value) => value + 1)}
              className={PAGER}
            >
              Suivant
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
