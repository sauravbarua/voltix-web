import { buildImageUrl } from '@/lib/cloudinary';
import { cn } from '@/lib/utils';

interface CartThumbProps {
  image: { publicId: string; alt: string } | null;
  /** The browser builds the URL, so the server passes the cloud name down. */
  cloudName: string | undefined;
  width: number;
  label: string;
  className?: string;
}

/** A square product picture drawn as a background, so it needs no image domain settings. */
export function CartThumb({ image, cloudName, width, label, className }: CartThumbProps) {
  const url = image !== null && cloudName ? buildImageUrl(cloudName, image.publicId, width) : null;
  const alt = image !== null && image.alt !== '' ? image.alt : label;
  return (
    <span
      role="img"
      aria-label={alt}
      className={cn('block aspect-square w-full bg-soft bg-cover bg-center', className)}
      style={url ? { backgroundImage: `url("${url}")` } : undefined}
    />
  );
}
