/** Where to go after signing in: a path of this site, never another site or an auth page. */
export function safeNextPath(raw: string | undefined): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return '/';
  if (raw.startsWith('/connexion') || raw.startsWith('/inscription')) return '/';
  return raw;
}
