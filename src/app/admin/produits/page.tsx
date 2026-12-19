import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminProductsView } from '@/components/admin/products/admin-products-view';
import { ADMIN_PRODUCTS_PATH } from '@/features/admin/products/paths';

export const metadata: Metadata = { title: 'Produits' };

export default function AdminProductsPage() {
  return (
    <div className="flex flex-col gap-5">
      <AdminBreadcrumb current={{ label: 'Produits', href: ADMIN_PRODUCTS_PATH }} />
      <Suspense fallback={null}>
        <AdminProductsView />
      </Suspense>
    </div>
  );
}
