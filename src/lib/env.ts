import { z } from 'zod';

const trimTrailingSlashes = (value: string): string => value.replace(/\/+$/, '');

/** Server-side configuration. Keep this in step with .env.example (a test checks it). */
export const envSchema = z.object({
  API_URL: z.url().transform(trimTrailingSlashes),
  SITE_URL: z.url().transform(trimTrailingSlashes),
  /** Cloudinary cloud name for product images. Empty means no images (placeholders are shown). */
  CLOUDINARY_CLOUD_NAME: z
    .string()
    .optional()
    .transform((value) => (value === undefined || value.trim() === '' ? undefined : value.trim())),
});

export type Env = z.output<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment: ${problems}`);
  }
  return result.data;
}

let cached: Env | undefined;

/** Reads process.env once, on first use, so a missing variable fails loudly and early. */
export function getEnv(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
