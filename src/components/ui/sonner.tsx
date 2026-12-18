'use client';

import type { CSSProperties } from 'react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

const toasterStyle = {
  '--normal-bg': '#ffffff',
  '--normal-border': 'var(--color-line)',
  '--normal-text': 'var(--color-ink)',
  '--success-bg': 'var(--color-ok-bg)',
  '--success-border': 'var(--color-ok-dot)',
  '--success-text': 'var(--color-ok-ink)',
  '--error-bg': 'var(--color-bad-bg)',
  '--error-border': 'var(--color-bad-dot)',
  '--error-text': 'var(--color-bad-ink)',
  '--border-radius': '1rem',
} as CSSProperties;

/** Toast region. Use `toast.success(title, { description })` from "sonner" anywhere. */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      richColors
      containerAriaLabel="Notifications"
      style={toasterStyle}
      {...props}
    />
  );
}
