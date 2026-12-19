import type { Metadata } from 'next';

import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminBrandsView } from '@/components/admin/brands/admin-brands-view';
import { getEnv } from '@/lib/env';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Marques' };

export default function AdminBrandsPage() {
  return (
    <div>
      <AdminBreadcrumb current={{ label: 'Marques', href: `${routes.admin}/marques` }} />
      <h1 className="mb-5 text-3xl font-bold lg:text-4xl">Marques</h1>
      <AdminBrandsView cloudName={getEnv().CLOUDINARY_CLOUD_NAME} />
    </div>
  );
}
