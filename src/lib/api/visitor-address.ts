import { isIP } from 'node:net';

/**
 * The visitor's address as seen by the reverse proxy in front of the web server.
 *
 * We take the LAST X-Forwarded-For entry: that is the one our own proxy (nginx)
 * appended or set, so a visitor cannot choose it. Earlier entries are client-controlled.
 * Without any proxy (local development) there is no address and we return undefined.
 */
export function getVisitorAddress(headers: Headers): string | undefined {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const last = forwarded
      .split(',')
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0)
      .at(-1);
    if (last && isIP(last) !== 0) return last;
  }

  const real = headers.get('x-real-ip')?.trim();
  if (real && isIP(real) !== 0) return real;

  return undefined;
}
