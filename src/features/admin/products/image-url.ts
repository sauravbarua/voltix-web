/** Square thumbnail of a stored image, or null when the Cloudinary cloud name is not configured. */
export function productImageUrl(publicId: string): string | null {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloud) return null;
  return `https://res.cloudinary.com/${cloud}/image/upload/c_fill,w_160,h_160,f_auto,q_auto/${publicId}`;
}
