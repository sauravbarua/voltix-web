'use client';

import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { OTP_LENGTH, cleanOtp } from '@/features/auth/validation';
import { cn } from '@/lib/utils';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  readOnly?: boolean;
}

/** Six boxes for a one-time code. Typing moves on, Backspace goes back, a paste fills them all. */
export function OtpInput({ value, onChange, invalid = false, readOnly = false }: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: OTP_LENGTH }, (_, index) => value[index] ?? '');

  function focusAt(index: number) {
    refs.current[Math.min(Math.max(index, 0), OTP_LENGTH - 1)]?.focus();
  }

  function write(index: number, raw: string) {
    const typed = cleanOtp(raw);
    const head = digits.slice(0, index).join('');
    const tail = typed.length > 1 ? '' : digits.slice(index + 1).join('');
    onChange(cleanOtp(head + typed + tail));
    focusAt(head.length + typed.length);
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = cleanOtp(event.clipboardData.getData('text'));
    onChange(pasted);
    focusAt(pasted.length);
  }

  function onKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const target = digits[index] ? index : index - 1;
      if (target < 0) return;
      onChange(digits.filter((_, position) => position !== target).join(''));
      focusAt(target);
    } else if (event.key === 'ArrowLeft') {
      focusAt(index - 1);
    } else if (event.key === 'ArrowRight') {
      focusAt(index + 1);
    }
  }

  return (
    <div className="flex justify-between gap-2">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            refs.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Chiffre ${index + 1} sur ${OTP_LENGTH}`}
          aria-invalid={invalid ? true : undefined}
          value={digit}
          readOnly={readOnly}
          onChange={(event) => write(index, event.target.value)}
          onKeyDown={(event) => onKeyDown(index, event)}
          onPaste={onPaste}
          onFocus={(event) => event.target.select()}
          className={cn(
            'size-12 min-w-0 flex-1 rounded-xl border-[1.5px] bg-white text-center font-display text-2xl font-bold focus:border-ink sm:size-14',
            invalid ? 'border-accent' : 'border-ink/30',
          )}
        />
      ))}
    </div>
  );
}
