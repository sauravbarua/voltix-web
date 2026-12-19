import { Suspense } from 'react';
import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminReviewsView } from '@/components/admin/reviews/admin-reviews-view';
import { ADMIN_REVIEWS_PATH } from '@/features/admin/reviews/query';

export const metadata = { title: 'Avis' };

export default function AdminReviewsPage() {
  return (
    <>
      <AdminBreadcrumb current={{ label: 'Avis', href: ADMIN_REVIEWS_PATH }} />
      <Suspense>
        <AdminReviewsView />
      </Suspense>
    </>
  );
}
