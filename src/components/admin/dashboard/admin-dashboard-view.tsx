'use client';

import { LayoutDashboard, RefreshCw, TriangleAlert } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { EmptyPanel } from '@/components/home/panels';
import { loadDashboard, type DashboardData } from '@/features/admin/dashboard/api';
import { averageBasketCents, percentChange } from '@/features/admin/dashboard/metrics';
import { dashboardHref, parsePeriod, PERIODS } from '@/features/admin/dashboard/period';
import { formatPrice } from '@/features/admin/products/format';
import { KpiCard } from './kpi-card';
import { LowStockCard } from './low-stock-card';
import { RevenueChart } from './revenue-chart';
import { StatusBreakdown } from './status-breakdown';
import { TopProducts } from './top-products';

type Loaded =
  { key: string; status: 'ready'; data: DashboardData } | { key: string; status: 'error' };

const SECTION = 'rounded-2xl border border-line bg-white';
const SECTION_TITLE =
  'flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3';

export function AdminDashboardView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const period = parsePeriod(searchParams);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  const key = `${period}|${attempt}`;
  const view = loaded && loaded.key === key ? loaded : null;

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(period, controller.signal)
      .then((data) => setLoaded({ key, status: 'ready', data }))
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ key, status: 'error' });
      });
    return () => controller.abort();
  }, [period, key]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold lg:text-4xl">Tableau de bord</h1>
        <div className="inline-flex rounded-full bg-soft p-1" role="group" aria-label="Période">
          {PERIODS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === period}
              onClick={() => router.replace(dashboardHref(value))}
              className={`min-h-11 rounded-full px-4 text-sm font-bold ${
                value === period ? 'bg-white shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              {value} jours
            </button>
          ))}
        </div>
      </div>

      {view === null ? (
        <div aria-busy="true" className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-2xl bg-soft motion-reduce:animate-none"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl bg-soft motion-reduce:animate-none" />
          <div className="grid gap-5 xl:grid-cols-2">
            <div className="h-64 animate-pulse rounded-2xl bg-soft motion-reduce:animate-none" />
            <div className="h-64 animate-pulse rounded-2xl bg-soft motion-reduce:animate-none" />
          </div>
        </div>
      ) : view.status === 'error' ? (
        <EmptyPanel
          icon={TriangleAlert}
          title="Impossible de charger les statistiques"
          text="Le service ne répond pas."
        >
          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-bold text-page hover:bg-black"
          >
            <RefreshCw aria-hidden="true" className="size-5" />
            Réessayer
          </button>
        </EmptyPanel>
      ) : view.data.current.totals.orders === 0 ? (
        <EmptyPanel
          icon={LayoutDashboard}
          title="Pas encore de données"
          text="Les indicateurs apparaîtront dès la première commande de la période."
        />
      ) : (
        <Dashboard data={view.data} />
      )}
    </div>
  );
}

function Dashboard({ data }: { data: DashboardData }) {
  const { current, previous, lowStock } = data;
  const basket = (revenueCents: number, orders: number) => averageBasketCents(revenueCents, orders);
  const currentBasket = basket(current.totals.revenueCents, current.totals.orders);
  const trend = (now: number, before: number | undefined) =>
    before === undefined ? null : percentChange(now, before);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Chiffre d’affaires"
          value={formatPrice(current.totals.revenueCents)}
          series={current.days.map((day) => day.revenueCents)}
          delta={trend(current.totals.revenueCents, previous?.totals.revenueCents)}
        />
        <KpiCard
          label="Commandes"
          value={String(current.totals.orders)}
          series={current.days.map((day) => day.orders)}
          delta={trend(current.totals.orders, previous?.totals.orders)}
        />
        <KpiCard
          label="Panier moyen"
          value={formatPrice(currentBasket)}
          series={current.days.map((day) => basket(day.revenueCents, day.orders))}
          delta={trend(
            currentBasket,
            previous ? basket(previous.totals.revenueCents, previous.totals.orders) : undefined,
          )}
        />
        <KpiCard
          label="Produits en stock faible"
          value={String(current.lowStockCount)}
          series={null}
          delta={null}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[2fr_1fr]">
        <section className={SECTION}>
          <div className={SECTION_TITLE}>
            <h2 className="text-xl font-bold">Chiffre d’affaires par jour</h2>
          </div>
          <RevenueChart days={current.days} />
        </section>
        <section className={SECTION}>
          <div className={SECTION_TITLE}>
            <h2 className="text-xl font-bold">Commandes par statut</h2>
          </div>
          <StatusBreakdown counts={current.ordersByStatus} />
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[3fr_2fr]">
        <section className={SECTION}>
          <div className={SECTION_TITLE}>
            <h2 className="text-xl font-bold">Produits les plus vendus</h2>
          </div>
          <TopProducts products={current.topProducts} />
        </section>
        <LowStockCard count={current.lowStockCount} list={lowStock} />
      </div>
    </div>
  );
}
