import { Suspense } from 'react';
import { Hero } from '@/components/home/hero';
import { HomeSections } from '@/components/home/home-sections';
import { HomeSkeleton } from '@/components/home/home-skeleton';

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-14 px-4 py-8 sm:px-6 lg:gap-20 lg:py-12">
      <Hero />
      <Suspense fallback={<HomeSkeleton />}>
        <HomeSections />
      </Suspense>
    </div>
  );
}
