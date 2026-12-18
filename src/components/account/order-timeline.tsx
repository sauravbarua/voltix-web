import { Check, Clock, Undo2, X } from 'lucide-react';

import type { Step, StepState } from '@/features/orders/timeline';

const BULLETS: Record<StepState, string> = {
  done: 'bg-ink text-page',
  current: 'bg-accent text-white',
  future: 'border-2 border-dashed border-ink/30 bg-white',
  cancelled: 'bg-soft text-neutral-ink',
  expired: 'bg-bad-bg text-bad-ink',
};

function StepIcon({ state }: { state: StepState }) {
  switch (state) {
    case 'done':
      return <Check className="size-4" aria-hidden="true" />;
    case 'current':
      return <Clock className="size-4" aria-hidden="true" />;
    case 'cancelled':
      return <Undo2 className="size-4" aria-hidden="true" />;
    case 'expired':
      return <X className="size-4" aria-hidden="true" />;
    case 'future':
      return null;
  }
}

export function OrderTimeline({ steps }: { steps: readonly Step[] }) {
  return (
    <ol aria-label="Suivi de la commande" className="flex flex-col">
      {steps.map((step, index) => (
        <li
          key={step.key}
          aria-current={step.state === 'current' ? 'step' : undefined}
          className="relative flex gap-4 pb-6 last:pb-0"
        >
          {index < steps.length - 1 ? (
            <span
              aria-hidden="true"
              className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${
                step.state === 'done' ? 'bg-ink' : 'bg-line'
              }`}
            />
          ) : null}
          <span
            className={`relative flex size-8 shrink-0 items-center justify-center rounded-full ${BULLETS[step.state]}`}
          >
            <StepIcon state={step.state} />
          </span>
          <div>
            <p className={`font-bold ${step.state === 'future' ? 'text-muted' : ''}`}>
              {step.label}
            </p>
            <p className="text-sm text-muted">{step.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
