'use client';

import { useId, useState } from 'react';
import { cn } from '@/lib/utils';

const LONG_TEXT = 180;

/** A description cut to two lines, with a "Lire la suite" toggle when it is long. */
export function ClampedText({ text }: { text: string }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > LONG_TEXT;

  return (
    <>
      <p id={id} className={cn('mt-1 max-w-2xl text-muted', isLong && !expanded && 'line-clamp-2')}>
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((value) => !value)}
          className="mt-1 inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:text-accent"
        >
          {expanded ? 'Réduire' : 'Lire la suite'}
        </button>
      )}
    </>
  );
}
