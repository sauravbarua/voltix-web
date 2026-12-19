import type { Metadata } from 'next';

import { LegalPage } from '@/components/legal/legal-page';
import { legalNotice } from '@/features/legal/legal-notice';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: legalNotice.title };

export default function LegalNoticePage() {
  return <LegalPage doc={legalNotice} path={routes.legalNotice} />;
}
