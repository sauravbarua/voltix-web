import { buildImageUrl } from '@/lib/cloudinary';

interface OrderImageProps {
  image: { publicId: string; alt: string } | null;
  name: string;
  cloudName: string | undefined;
  width?: number;
}

export function OrderImage({ image, name, cloudName, width = 160 }: OrderImageProps) {
  const src = cloudName && image ? buildImageUrl(cloudName, image.publicId, width) : null;
  return (
    <span
      role="img"
      aria-label={image?.alt ?? name}
      className="block aspect-square w-full bg-soft bg-cover bg-center"
      style={src ? { backgroundImage: `url(${src})` } : undefined}
    />
  );
}
