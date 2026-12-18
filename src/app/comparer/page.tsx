import type { Metadata } from 'next';

import { Breadcrumb } from '@/components/catalog/breadcrumb';
import { PageShell } from '@/components/catalog/page-shell';
import { CompareView } from '@/components/compare/compare-view';
import { getEnv } from '@/lib/env';
import { routes } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Comparer des produits',
  robots: { index: false, follow: true },
};

export default function ComparePage() {
  return (
    <PageShell>
      <Breadcrumb
        items={[
          { label: 'Accueil', href: routes.home },
          { label: 'Comparateur', href: routes.compare },
        ]}
      />
      <CompareView cloudName={getEnv().CLOUDINARY_CLOUD_NAME} />
    </PageShell>
  );
}
