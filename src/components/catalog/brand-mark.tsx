import Image from 'next/image';
import { imageUrl } from '@/lib/cloudinary';

interface BrandMarkProps {
  name: string;
  logo: { publicId: string; alt: string } | null;
  width: number;
}

/** The logo, or the brand name when there is no logo (or no Cloudinary cloud name). The parent is `relative`. */
export function BrandMark({ name, logo, width }: BrandMarkProps) {
  const src = logo ? imageUrl(logo.publicId, width) : undefined;
  if (logo && src) {
    return (
      <Image
        src={src}
        alt={logo.alt || name}
        fill
        unoptimized
        sizes={`${width}px`}
        className="object-contain p-3"
      />
    );
  }
  return (
    <span className="px-2 text-center font-display text-xl font-extrabold tracking-tight">
      {name}
    </span>
  );
}
