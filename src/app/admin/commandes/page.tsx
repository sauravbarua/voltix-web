import type { Metadata } from 'next';

import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminOrdersView } from '@/components/admin/orders/admin-orders-view';
import { parseAdminOrdersParams } from '@/features/admin/orders/query';
import { ADMIN_ORDERS_PATH } from '@/features/admin/paths';

export const metadata: Metadata = { title: 'Commandes' };

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminOrdersPage({ searchParams }: PageProps) {
  const params = parseAdminOrdersParams(await searchParams);

  return (
    <div>
      <AdminBreadcrumb current={{ label: 'Commandes', href: ADMIN_ORDERS_PATH }} />
      <h1 className="mb-5 text-3xl font-bold lg:text-4xl">Commandes</h1>
      <AdminOrdersView params={params} />
    </div>
  );
}
