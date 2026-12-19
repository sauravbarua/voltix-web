import type { Metadata } from 'next';

import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminCategoriesView } from '@/components/admin/categories/admin-categories-view';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Catégories' };

export default function AdminCategoriesPage() {
  return (
    <div>
      <AdminBreadcrumb current={{ label: 'Catégories', href: `${routes.admin}/categories` }} />
      <h1 className="mb-5 text-3xl font-bold lg:text-4xl">Catégories</h1>
      <AdminCategoriesView />
    </div>
  );
}
