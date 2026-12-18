import { Circle, CircleCheck } from 'lucide-react';
import { passwordRules } from '@/features/auth/validation';
import { cn } from '@/lib/utils';

export function PasswordRules({ password }: { password: string }) {
  return (
    <ul className="grid gap-1 text-sm" aria-label="Règles du mot de passe">
      {passwordRules(password).map((rule) => (
        <li
          key={rule.label}
          className={cn('flex items-center gap-2', rule.met ? 'text-ok-ink' : 'text-muted')}
        >
          {rule.met ? (
            <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
          ) : (
            <Circle className="size-4 shrink-0" aria-hidden="true" />
          )}
          <span>{rule.label}</span>
          <span className="sr-only">{rule.met ? '(respectée)' : '(non respectée)'}</span>
        </li>
      ))}
    </ul>
  );
}
