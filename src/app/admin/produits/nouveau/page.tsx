import type { Metadata } from 'next';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { ProductEditor } from '@/components/admin/products/product-editor';
import { ADMIN_NEW_PRODUCT_PATH } from '@/features/admin/products/paths';

export const metadata: Metadata = { title: 'Nouveau produit' };

export default function AdminNewProductPage() {
  return (
    <div className="flex flex-col gap-5">
      <AdminBreadcrumb current={{ label: 'Nouveau produit', href: ADMIN_NEW_PRODUCT_PATH }} />
      <ProductEditor productId={null} />
    </div>
  );
}
