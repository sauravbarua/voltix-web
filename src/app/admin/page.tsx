import { Suspense } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminDashboardView } from '@/components/admin/dashboard/admin-dashboard-view';
import { ADMIN_DASHBOARD_PATH } from '@/features/admin/dashboard/period';

export const metadata = { title: 'Tableau de bord' };

export default function AdminDashboardPage() {
  return (
    <>
      <AdminBreadcrumb current={{ label: 'Tableau de bord', href: ADMIN_DASHBOARD_PATH }} />
      <Suspense>
        <AdminDashboardView />
      </Suspense>
    </>
  );
}
