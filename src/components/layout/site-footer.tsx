import Link from 'next/link';
import { LogoMark } from '@/components/layout/logo-mark';
import type { NavCategory } from '@/features/catalog/nav';
import { categoryPath } from '@/features/catalog/paths';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';

const linkClass = 'flex min-h-9 items-center text-sm text-[#C9CCD2] hover:text-white';

const columns = [
  { title: 'Aide', links: [{ href: routes.orders, label: 'Suivre ma commande' }] },
  {
    title: 'Informations légales',
    links: [
      { href: routes.terms, label: 'Conditions générales de vente' },
      { href: routes.privacy, label: 'Politique de confidentialité' },
      { href: routes.legalNotice, label: 'Mentions légales' },
    ],
  },
  {
    title: 'Le projet',
    links: [
      { href: routes.demo, label: 'Page de démonstration' },
      { href: routes.brands, label: 'Toutes les marques' },
    ],
  },
] as const;

interface SiteFooterProps {
  /** Top-level categories from the API; the layout fetches them. */
  categories?: readonly NavCategory[];
}

export function SiteFooter({ categories = [] }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-ink text-[#C9CCD2]">
      <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-14 sm:px-6">
        <div
          className={cn(
            'grid gap-10 sm:grid-cols-2',
            categories.length > 0 ? 'lg:grid-cols-5' : 'lg:grid-cols-4',
          )}
        >
          <div className="flex flex-col gap-3">
            <p className="flex items-center gap-2 font-display text-2xl font-extrabold text-page">
              <LogoMark />
              <span>
                Voltix<span className="text-accent">.</span>
              </span>
            </p>
            <p className="text-sm leading-relaxed">
              Informatique, téléphonie, image et son, électroménager. Livraison offerte dès
              50&nbsp;€.
            </p>
          </div>
          {categories.length > 0 && (
            <div className="flex flex-col">
              <p className="mb-2 font-bold text-page">Catégories</p>
              {categories.map((category) => (
                <Link key={category.slug} href={categoryPath(category.slug)} className={linkClass}>
                  {category.name}
                </Link>
              ))}
            </div>
          )}
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col">
              <p className="mb-2 font-bold text-page">{column.title}</p>
              {column.links.map((link) => (
                <Link key={link.href} href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap justify-between gap-3 border-t border-[#343A44] pt-6 text-[13px]">
          <span>© {year} Voltix. Site de démonstration, aucune commande réelle.</span>
          <span>Paiement sécurisé par Stripe</span>
        </div>
      </div>
    </footer>
  );
}
