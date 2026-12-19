import { Breadcrumb } from '@/components/catalog/breadcrumb';
import { PageShell } from '@/components/catalog/page-shell';
import { formatLegalDate } from '@/features/legal/format';
import type { LegalDocument } from '@/features/legal/types';
import { routes } from '@/lib/routes';

interface LegalPageProps {
  doc: LegalDocument;
  /** The path of the page, for the breadcrumb. */
  path: string;
}

export function LegalPage({ doc, path }: LegalPageProps) {
  return (
    <PageShell>
      <div className="grid gap-12 lg:grid-cols-[240px_minmax(0,720px)] lg:justify-center">
        <nav aria-label="Sommaire" className="hidden lg:block">
          <div className="sticky top-40">
            <p className="mb-3 text-sm font-bold">Sommaire</p>
            <ul className="flex flex-col gap-1 border-l border-line text-sm">
              {doc.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="-ml-px flex min-h-11 items-center border-l-2 border-transparent pl-4 text-muted hover:border-accent hover:text-ink"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <article className="max-w-[720px]">
          <Breadcrumb
            items={[
              { label: 'Accueil', href: routes.home },
              { label: doc.title, href: path },
            ]}
          />
          <h1 className="mt-4 text-4xl font-bold lg:text-[40px]">{doc.title}</h1>
          <p className="mb-8 mt-2 text-sm text-muted">
            Dernière mise à jour :{' '}
            <time dateTime={doc.updatedAt}>{formatLegalDate(doc.updatedAt)}</time>
          </p>
          <div className="flex flex-col gap-10 text-[17px] leading-relaxed">
            {doc.sections.map((section) => (
              <section key={section.id}>
                <h2 id={section.id} className="mb-3 scroll-mt-40 text-2xl font-bold">
                  {section.title}
                </h2>
                <div className="max-w-[68ch] space-y-3 text-muted">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </PageShell>
  );
}
