import type { Metadata } from 'next';

import { OrderDetail } from '@/components/account/order-detail';
import { getEnv } from '@/lib/env';

export const metadata: Metadata = { title: 'Détail de la commande' };

interface OrderPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function OrderPage({ params, searchParams }: OrderPageProps) {
  const { id } = await params;
  const { checkout } = await searchParams;
  return (
    <OrderDetail
      id={id}
      cloudName={getEnv().CLOUDINARY_CLOUD_NAME}
      returning={checkout === 'success'}
    />
  );
}
