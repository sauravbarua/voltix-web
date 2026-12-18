import { useState } from 'react';
import { toast } from 'sonner';
import { startGoogle } from './api';
import { genericMessage } from './error-messages';

/** Asks the API for the Google address and goes there. */
export function useGoogleSignIn(acceptsTerms: boolean): {
  start: () => Promise<void>;
  pending: boolean;
} {
  const [pending, setPending] = useState(false);

  async function start(): Promise<void> {
    setPending(true);
    try {
      const { url } = await startGoogle(acceptsTerms);
      window.location.assign(url);
    } catch (error) {
      toast.error(genericMessage(error));
      setPending(false);
    }
  }

  return { start, pending };
}
