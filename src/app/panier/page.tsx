import type { Metadata } from 'next';
import { connection } from 'next/server';
import { CartView } from '@/components/cart/cart-view';
import { getEnv } from '@/lib/env';

export const metadata: Metadata = { title: 'Panier', robots: { index: false } };

export default async function CartPage() {
  await connection();
  return (
    <div className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 lg:py-12">
      <CartView cloudName={getEnv().CLOUDINARY_CLOUD_NAME} />
    </div>
  );
}
