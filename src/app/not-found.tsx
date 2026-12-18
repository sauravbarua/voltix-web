import { House } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Page introuvable' };

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-1 items-center justify-center px-4 py-12 sm:px-6">
      <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
        <div
          className="bg-tone-4 flex aspect-[4/3] w-full max-w-md items-center justify-center rounded-3xl"
          role="img"
          aria-label="Erreur 404"
        >
          <span className="font-display text-[clamp(88px,22vw,168px)] font-extrabold leading-none tracking-[-0.04em]">
            404
          </span>
        </div>
        <h1 className="text-4xl font-bold">Page introuvable</h1>
        <p className="max-w-md text-muted">
          Cette page n’existe pas ou a été déplacée. Vérifiez l’adresse ou retournez à l’accueil.
        </p>
        <form
          role="search"
          action={routes.search}
          className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
        >
          <label className="flex-1">
            <span className="sr-only">Rechercher un produit</span>
            <input
              type="search"
              name="q"
              placeholder="Rechercher un produit"
              className="h-[52px] w-full rounded-full border-[1.5px] border-ink/30 bg-white px-5 placeholder:text-muted"
            />
          </label>
          <Button type="submit" variant="dark">
            Rechercher
          </Button>
        </form>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href={routes.home}>
              <House className="size-5" aria-hidden="true" />
              Retour à l’accueil
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={routes.search}>Voir tous les produits</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
