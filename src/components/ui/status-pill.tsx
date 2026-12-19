import { cn } from '@/lib/utils';

interface StatusPillProps {
  label: string;
  /** Background and text colour classes. */
  badge: string;
  /** Colour class of the small dot. */
  dot: string;
}

/** The coloured pill every status in the app uses (orders, products). */
export function StatusPill({ label, badge, dot }: StatusPillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-bold',
        badge,
      )}
    >
      <span className={cn('size-2 rounded-full', dot)} aria-hidden="true" />
      {label}
    </span>
  );
}
