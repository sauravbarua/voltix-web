import Link from 'next/link';
import { CompareBar } from '@/components/compare/compare-bar';
import { AccountMenu } from '@/components/layout/account-menu';
import { CartMenu } from '@/components/layout/cart-menu';
import { LogoMark } from '@/components/layout/logo-mark';
import { MobileMenu } from '@/components/layout/mobile-menu';
import { categoryNavLinks, primaryNavLinks } from '@/components/layout/nav-links';
import { SearchBox } from '@/components/search/search-box';
import type { NavCategory } from '@/features/catalog/nav';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';

interface SiteHeaderProps {
  /** Top-level categories from the API; the layout fetches them. */
  categories?: readonly NavCategory[];
  /** Cloudinary cloud name: the browser builds the image URLs from it. */
  cloudName?: string | undefined;
}

export function SiteHeader({ categories = [], cloudName }: SiteHeaderProps) {
  const links = [...categoryNavLinks(categories), ...primaryNavLinks];

  return (
    <>
      <div className="bg-ink px-4 py-2.5 text-center text-[13px] text-page">
        Livraison offerte dès 50&nbsp;€ · Retours sous 14 jours · Paiement sécurisé
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6 lg:flex-nowrap lg:gap-x-6">
          <MobileMenu links={links} />
          <Link
            href={routes.home}
            className="flex items-center gap-2 font-display text-[26px] font-extrabold tracking-[-0.02em]"
            aria-label="Voltix, accueil"
          >
            <LogoMark />
            <span>
              Voltix<span className="text-accent">.</span>
            </span>
          </Link>
          <form
            role="search"
            action={routes.search}
            className="relative order-last w-full lg:order-none lg:w-auto lg:flex-1"
          >
            <SearchBox cloudName={cloudName} />
          </form>
          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <AccountMenu />
            <CartMenu cloudName={cloudName} />
          </div>
        </div>
        <nav aria-label="Navigation principale" className="hidden border-t border-line lg:block">
          <ul className="mx-auto flex max-w-[1280px] items-center gap-1 overflow-x-auto whitespace-nowrap px-6">
            {links.map((link, index) => (
              <li key={link.href} className={cn(index === categories.length && 'ml-auto')}>
                <Link
                  href={link.href}
                  className={cn(
                    'flex min-h-12 items-center px-3 text-[15px] font-bold',
                    link.highlight ? 'text-accent hover:underline' : 'hover:text-accent',
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <CompareBar />
    </>
  );
}
