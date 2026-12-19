import type { Metadata } from 'next';

import { LegalPage } from '@/components/legal/legal-page';
import { privacy } from '@/features/legal/privacy';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: privacy.title };

export default function PrivacyPage() {
  return <LegalPage doc={privacy} path={routes.privacy} />;
}
