'use client';

import { useGoogleSignIn } from '@/features/auth/use-google-sign-in';

interface GoogleButtonProps {
  acceptsTerms?: boolean;
  disabled?: boolean;
}

export function GoogleButton({ acceptsTerms = false, disabled = false }: GoogleButtonProps) {
  const { start, pending } = useGoogleSignIn(acceptsTerms);

  return (
    <button
      type="button"
      disabled={disabled || pending}
      onClick={() => void start()}
      className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border-[1.5px] border-ink/30 bg-white px-6 font-bold hover:border-ink disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span
        className="flex size-6 items-center justify-center rounded-full border border-ink/20 text-sm font-extrabold"
        aria-hidden="true"
      >
        G
      </span>
      Continuer avec Google
    </button>
  );
}
