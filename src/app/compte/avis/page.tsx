import type { Metadata } from 'next';

import { ReviewsList } from '@/components/account/reviews-list';

export const metadata: Metadata = { title: 'Mes avis' };

export default function ReviewsPage() {
  return <ReviewsList />;
}
