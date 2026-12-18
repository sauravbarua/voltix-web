import { Search, ShoppingCart, User } from 'lucide-react';
import Link from 'next/link';
import { LogoMark } from '@/components/layout/logo-mark';
import { MobileMenu } from '@/components/layout/mobile-menu';
import { categoryNavLinks, primaryNavLinks } from '@/components/layout/nav-links';
import type { NavCategory } from '@/features/catalog/nav';
import { Popover } from '@/components/layout/popover';
import { Button } from '@/components/ui/button';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';

/** Logged-out menu. Phase 4 swaps in the signed-in menu from the session. */
function AccountMenu() {
  return (
    <Popover
      triggerClassName="flex min-h-11 items-center gap-2 rounded-full px-3 hover:bg-soft"
      panelClassName="w-72 p-2"
      trigger={
        <>
          <User className="size-[22px]" aria-hidden="true" />
          <span className="sr-only text-sm font-bold xl:not-sr-only">Se connecter</span>
        </>
      }
    >
      <div className="flex flex-col gap-3 p-3">
        <p className="font-bold">Bienvenue chez Voltix</p>
        <Button asChild size="sm" className="w-full">
          <Link href={routes.login}>Se connecter</Link>
        </Button>
        <Link
          href={routes.register}
          className="inline-flex min-h-11 items-center justify-center font-bold underline underline-offset-4 hover:text-accent"
        >
          Créer un compte
        </Link>
      </div>
    </Popover>
  );
}

/** Empty mini-cart. Phase 5 fills it from the cart endpoints. */
function CartMenu() {
  return (
    <Popover
      triggerClassName="relative flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-bold text-page hover:bg-black"
      panelClassName="w-[min(92vw,400px)]"
      trigger={
        <>
          <ShoppingCart className="size-5" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Panier</span>
        </>
      }
    >
      <div className="p-4">
        <p className="font-display text-xl font-bold">Mon panier</p>
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-soft">
            <ShoppingCart className="size-6" aria-hidden="true" />
          </span>
          <p className="font-bold">Votre panier est vide</p>
          <Button asChild variant="outline" size="sm">
            <Link href={routes.search}>Découvrir les produits</Link>
          </Button>
        </div>
      </div>
    </Popover>
  );
}

interface SiteHeaderProps {
  /** Top-level categories from the API; the layout fetches them. */
  categories?: readonly NavCategory[];
}

export function SiteHeader({ categories = [] }: SiteHeaderProps) {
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
            <label htmlFor="q" className="sr-only">
              Rechercher un produit, une catégorie ou une marque
            </label>
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
              <Search className="size-5" aria-hidden="true" />
            </span>
            <input
              id="q"
              name="q"
              type="search"
              autoComplete="off"
              placeholder="Rechercher un produit, une marque…"
              className="h-12 w-full rounded-full border-[1.5px] border-ink/30 bg-page pl-12 pr-24 text-base placeholder:text-muted focus:border-ink focus:bg-white"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-full bg-ink px-4 text-sm font-bold text-page hover:bg-black"
            >
              Chercher
            </button>
          </form>
          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <AccountMenu />
            <CartMenu />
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
    </>
  );
}
