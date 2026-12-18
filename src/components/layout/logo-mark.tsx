import { cn } from '@/lib/utils';

/** The Voltix "V" bolt. Decorative: always sits next to the wordmark. Keep in step with app/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="205 205 614 614"
      className={cn('size-8 shrink-0', className)}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="205" y="205" width="614" height="614" rx="66" className="fill-ink" />
      <path
        className="fill-accent-dark"
        d="M302 329H399L504 584L463 705ZM618 318L489 506H545L501 639L626 464H568ZM625 329H722L561 705H471L654 449H589Z"
      />
    </svg>
  );
}
