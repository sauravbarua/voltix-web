import type { Metadata } from 'next';

import { CheckoutView } from '@/components/checkout/checkout-view';
import { getEnv } from '@/lib/env';

export const metadata: Metadata = {
  title: 'Commande',
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutView cloudName={getEnv().CLOUDINARY_CLOUD_NAME} />;
}
