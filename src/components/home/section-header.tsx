import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface SectionHeaderProps {
  id: string;
  title: string;
  href: string;
  linkLabel?: string;
}

export function SectionHeader({ id, title, href, linkLabel = 'Tout voir' }: SectionHeaderProps) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <h2 id={id} className="text-3xl font-bold lg:text-4xl">
        {title}
      </h2>
      <Link
        href={href}
        className="inline-flex min-h-11 items-center gap-1 font-bold underline underline-offset-4 hover:text-accent"
      >
        {linkLabel}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
