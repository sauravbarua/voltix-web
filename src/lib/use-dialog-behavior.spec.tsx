// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useDialogBehavior } from './use-dialog-behavior';

function Dialog({ name, onEscape }: { name: string; onEscape: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  useDialogBehavior(panel, { open: true, onEscape });
  return (
    <div ref={panel} role="dialog" aria-label={name} tabIndex={-1}>
      <button type="button">{`${name} first`}</button>
      <button type="button">{`${name} last`}</button>
    </div>
  );
}

interface HostProps {
  outer?: boolean;
  inner?: boolean;
  onOuterEscape?: () => void;
  onInnerEscape?: () => void;
}

const noop = () => undefined;

function Host({
  outer = false,
  inner = false,
  onOuterEscape = noop,
  onInnerEscape = noop,
}: HostProps) {
  return (
    <>
      <button type="button">Opener</button>
      {outer ? <Dialog name="Outer" onEscape={onOuterEscape} /> : null}
      {inner ? <Dialog name="Inner" onEscape={onInnerEscape} /> : null}
    </>
  );
}

const active = () => document.activeElement?.textContent;

afterEach(cleanup);

describe('useDialogBehavior', () => {
  it('moves focus in, then gives it back to the opener', () => {
    const { rerender, getByText } = render(<Host />);
    getByText('Opener').focus();
    rerender(<Host outer />);
    expect(active()).toBe('Outer first');
    rerender(<Host />);
    expect(active()).toBe('Opener');
  });

  it('keeps Tab inside the dialog in both directions', () => {
    const { getByText } = render(<Host outer />);
    getByText('Outer last').focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(active()).toBe('Outer first');
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(active()).toBe('Outer last');
  });

  it('lets only the topmost dialog react to Escape', () => {
    const onOuterEscape = vi.fn();
    const onInnerEscape = vi.fn();
    render(<Host outer inner onOuterEscape={onOuterEscape} onInnerEscape={onInnerEscape} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onInnerEscape).toHaveBeenCalledTimes(1);
    expect(onOuterEscape).not.toHaveBeenCalled();
  });

  it('locks the page scroll until the last dialog closes', () => {
    const { rerender } = render(<Host outer inner />);
    expect(document.body.style.overflow).toBe('hidden');
    rerender(<Host outer />);
    expect(document.body.style.overflow).toBe('hidden');
    rerender(<Host />);
    expect(document.body.style.overflow).toBe('');
  });
});
