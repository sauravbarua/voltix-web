import type { Metadata } from 'next';

import { OrdersList } from '@/components/account/orders-list';
import { getEnv } from '@/lib/env';

export const metadata: Metadata = { title: 'Mes commandes' };

interface OrdersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const { page } = await searchParams;
  const parsed = Number(Array.isArray(page) ? page[0] : page);
  const current = Number.isInteger(parsed) && parsed >= 1 && parsed <= 10_000 ? parsed : 1;
  // The key remounts the list (and shows the loading state) when the page changes.
  return <OrdersList key={current} page={current} cloudName={getEnv().CLOUDINARY_CLOUD_NAME} />;
}
