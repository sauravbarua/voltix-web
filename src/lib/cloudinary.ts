import { getEnv } from '@/lib/env';

const DELIVERY_ORIGIN = 'https://res.cloudinary.com';

/**
 * Public delivery URL for an image: automatic format and quality, never upscaled
 * or cropped (`c_limit`), at most `width` pixels wide.
 */
export function buildImageUrl(cloudName: string, publicId: string, width: number): string {
  const path = publicId.split('/').map(encodeURIComponent).join('/');
  const transformation = `f_auto,q_auto,c_limit,w_${Math.round(width)}`;
  return `${DELIVERY_ORIGIN}/${encodeURIComponent(cloudName)}/image/upload/${transformation}/${path}`;
}

/** Image URL for the configured cloud, or undefined when no cloud name is set. */
export function imageUrl(publicId: string, width: number): string | undefined {
  const cloudName = getEnv().CLOUDINARY_CLOUD_NAME;
  return cloudName === undefined ? undefined : buildImageUrl(cloudName, publicId, width);
}
