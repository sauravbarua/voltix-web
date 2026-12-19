import type { Metadata, Viewport } from 'next';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import './globals.css';
import { SiteChrome } from '@/components/layout/site-chrome';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { Toaster } from '@/components/ui/sonner';
import { getNavCategories } from '@/features/catalog/nav';
import { getEnv } from '@/lib/env';
import { fontDisplay, fontSans } from '@/lib/fonts';
import { cn } from '@/lib/utils';

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(getEnv().SITE_URL),
    applicationName: 'Voltix',
    title: {
      default: 'Voltix | Informatique, téléphonie, image et son',
      template: '%s | Voltix',
    },
    description: 'Informatique, téléphonie, image et son, électroménager. Site de démonstration.',
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F6F6F3',
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  // Rendered per request, so `next build` never calls the API for the menus.
  await connection();
  const categories = await getNavCategories();
  const cloudName = getEnv().CLOUDINARY_CLOUD_NAME;

  return (
    <html lang="fr" className={cn(fontDisplay.variable, fontSans.variable)}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-page"
        >
          Aller au contenu
        </a>
        <SiteChrome
          header={<SiteHeader categories={categories} cloudName={cloudName} />}
          footer={<SiteFooter categories={categories} />}
        >
          {children}
        </SiteChrome>
        <Toaster />
      </body>
    </html>
  );
}
