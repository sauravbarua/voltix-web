import { Suspense } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminStockView } from '@/components/admin/stock/admin-stock-view';
import { ADMIN_STOCK_PATH } from '@/features/admin/stock/paths';

export const metadata = { title: 'Stock' };

export default function AdminStockPage() {
  return (
    <>
      <AdminBreadcrumb current={{ label: 'Stock', href: ADMIN_STOCK_PATH }} />
      <Suspense>
        <AdminStockView />
      </Suspense>
    </>
  );
}
