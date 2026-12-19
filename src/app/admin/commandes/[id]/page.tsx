import type { Metadata } from 'next';

import { AdminOrderDetail } from '@/components/admin/orders/admin-order-detail';
import { getEnv } from '@/lib/env';

export const metadata: Metadata = { title: 'Détail de la commande' };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderPage({ params }: PageProps) {
  const { id } = await params;
  return <AdminOrderDetail id={id} cloudName={getEnv().CLOUDINARY_CLOUD_NAME} />;
}
