import type { Metadata } from 'next';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { ProductEditor } from '@/components/admin/products/product-editor';
import { adminProductPath } from '@/features/admin/products/paths';

export const metadata: Metadata = { title: 'Modifier le produit' };

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="flex flex-col gap-5">
      <AdminBreadcrumb current={{ label: 'Modifier le produit', href: adminProductPath(id) }} />
      <ProductEditor key={id} productId={id} />
    </div>
  );
}
