import { ArrowRight, Gamepad2, Headphones, Laptop, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { DEALS_PATH, categoryPath } from '@/features/catalog/paths';

interface PromoTileProps {
  href: string;
  tone: string;
  icon: LucideIcon;
  eyebrow: string;
  title: string;
}

function PromoTile({ href, tone, icon: Icon, eyebrow, title }: PromoTileProps) {
  return (
    <Link
      href={href}
      className={`group flex min-h-[200px] flex-col justify-between rounded-3xl p-6 transition hover:-translate-y-px motion-reduce:transition-none ${tone}`}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-white">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-sm font-bold text-ink/70">{eyebrow}</span>
        <span className="mt-1 flex items-center justify-between font-display text-2xl font-bold leading-tight">
          {title}
          <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

/** Static marketing block: the API has no endpoint for it. */
export function Hero() {
  return (
    <section aria-label="Offres du moment" className="grid gap-4 lg:grid-cols-3 lg:gap-6">
      <div className="relative flex min-h-[420px] flex-col justify-between gap-10 overflow-hidden rounded-3xl bg-ink p-8 text-page sm:p-12 lg:col-span-2 lg:min-h-[480px]">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] text-white">
            Nos offres sur les ordinateurs portables
          </span>
        </div>
        <div className="flex max-w-xl flex-col gap-5">
          <h1 className="text-[clamp(38px,5.5vw,68px)] font-extrabold leading-[1] tracking-[-0.03em] text-balance">
            Une sélection d’ordinateurs portables à prix réduit
          </h1>
          <p className="max-w-md text-lg text-[#C9CCD2]">
            Des modèles pour le travail, les études ou le jeu, livrés gratuitement dès 50&nbsp;€
            d’achat.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="primary">
              <Link href={DEALS_PATH}>
                Voir les offres
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-ink"
            >
              <Link href={categoryPath('ordinateurs-portables')}>Tous les ordinateurs</Link>
            </Button>
          </div>
        </div>
        <div
          className="pointer-events-none absolute -right-10 top-8 hidden size-72 items-center justify-center rounded-full bg-white/5 text-white/40 lg:flex"
          aria-hidden="true"
        >
          <Laptop className="size-32" aria-hidden="true" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6">
        <PromoTile
          href={categoryPath('audio')}
          tone="bg-tone-2"
          icon={Headphones}
          eyebrow="Audio"
          title="Casques et enceintes"
        />
        <PromoTile
          href={categoryPath('gaming')}
          tone="bg-tone-1"
          icon={Gamepad2}
          eyebrow="Gaming"
          title="Tout pour jouer"
        />
      </div>
    </section>
  );
}
