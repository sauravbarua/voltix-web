import type { Metadata } from 'next';

import { LegalPage } from '@/components/legal/legal-page';
import { cgv } from '@/features/legal/cgv';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: cgv.title };

export default function TermsPage() {
  return <LegalPage doc={cgv} path={routes.terms} />;
}
