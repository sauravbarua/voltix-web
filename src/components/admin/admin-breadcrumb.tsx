import { Breadcrumb } from '@/components/catalog/breadcrumb';
import { routes } from '@/lib/routes';

interface AdminBreadcrumbProps {
  /** The pages between "Administration" and the current one. */
  trail?: readonly { label: string; href: string }[];
  current: { label: string; href: string };
}

export function AdminBreadcrumb({ trail = [], current }: AdminBreadcrumbProps) {
  return (
    <div className="mb-6">
      <Breadcrumb
        items={[
          { label: 'Accueil', href: routes.home },
          { label: 'Administration', href: routes.admin },
          ...trail,
          current,
        ]}
      />
    </div>
  );
}
