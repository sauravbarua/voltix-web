import { CircleAlert } from 'lucide-react';

/** The text field style of the admin forms. */
export const INPUT =
  'min-h-11 w-full rounded-lg border-[1.5px] border-ink/30 bg-white px-3 text-base placeholder:text-muted focus:border-ink focus-visible:outline-none aria-[invalid=true]:border-bad-ink focus:aria-[invalid=true]:border-bad-ink';

export function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} className="flex items-center gap-1.5 text-sm font-semibold text-bad-ink">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
