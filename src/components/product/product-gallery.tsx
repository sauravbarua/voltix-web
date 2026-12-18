'use client';

import { Package } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface GalleryImage {
  id: string;
  publicId: string;
  alt: string;
}

/** URLs built on the server (the Cloudinary settings are not available in the browser). */
export type ImageUrls = Readonly<Record<string, { main: string | null; thumb: string | null }>>;

interface ProductGalleryProps {
  images: readonly GalleryImage[];
  imageUrls: ImageUrls;
  name: string;
}

/** One large image and a row of thumbnails. Without a URL a placeholder shows. */
export function ProductGallery({ images, imageUrls, name }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];
  const mainSrc = current ? imageUrls[current.publicId]?.main : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-tone-5">
        {current && mainSrc ? (
          <Image
            src={mainSrc}
            alt={current.alt || name}
            fill
            priority
            unoptimized
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-contain"
          />
        ) : (
          <div
            role="img"
            aria-label={`${name}, vue principale`}
            className="flex size-full items-center justify-center text-ink/50"
          >
            <Package className="size-16" aria-hidden="true" />
          </div>
        )}
      </div>
      {images.length > 1 && (
        <ul className="grid grid-cols-5 gap-2 sm:gap-3">
          {images.map((image, position) => {
            const src = imageUrls[image.publicId]?.thumb;
            return (
              <li key={image.id}>
                <button
                  type="button"
                  aria-label={`Voir l’image ${position + 1} sur ${images.length}`}
                  aria-current={position === index ? 'true' : undefined}
                  onClick={() => setIndex(position)}
                  className={cn(
                    'relative block aspect-square w-full overflow-hidden rounded-2xl border-2 bg-tone-5',
                    position === index ? 'border-ink' : 'border-transparent hover:border-ink/40',
                  )}
                >
                  {src ? (
                    <Image
                      src={src}
                      alt=""
                      fill
                      unoptimized
                      sizes="120px"
                      className="object-contain"
                    />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
