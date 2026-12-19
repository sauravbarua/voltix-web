import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/** Open dialogs, oldest first. Only the last one reacts to the keyboard. */
const stack: symbol[] = [];

let scrollLocks = 0;
let overflowBefore = '';

function lockScroll(): void {
  if (scrollLocks === 0) {
    overflowBefore = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  scrollLocks += 1;
}

function unlockScroll(): void {
  scrollLocks -= 1;
  if (scrollLocks === 0) document.body.style.overflow = overflowBefore;
}

export function focusableIn(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => !element.hidden && element.getAttribute('aria-hidden') !== 'true',
  );
}

export interface DialogBehaviorOptions {
  open: boolean;
  /** Called when Escape is pressed while this dialog is the topmost one. */
  onEscape: () => void;
  /** The element to focus when the dialog opens. Defaults to the first focusable one. */
  initialFocus?: (panel: HTMLElement) => HTMLElement | null | undefined;
}

/**
 * What every modal dialog needs: focus moves in, Tab stays inside, Escape closes the topmost one,
 * the page behind does not scroll, and focus goes back to where it was. The panel should have
 * `tabIndex={-1}` so it can take focus when it holds nothing focusable.
 */
export function useDialogBehavior(
  panelRef: RefObject<HTMLElement | null>,
  options: DialogBehaviorOptions,
): void {
  const { open } = options;
  const latest = useRef(options);

  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    if (!open) return undefined;
    const panel = panelRef.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const id = Symbol('dialog');
    stack.push(id);
    lockScroll();

    if (panel) {
      const { initialFocus } = latest.current;
      const target = initialFocus ? initialFocus(panel) : focusableIn(panel)[0];
      (target ?? panel).focus();
    }

    function onKey(event: KeyboardEvent): void {
      if (stack[stack.length - 1] !== id) return;
      if (event.key === 'Escape') {
        latest.current.onEscape();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const items = focusableIn(panel);
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const active = document.activeElement;
      const outside = !panel.contains(active);
      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      stack.splice(stack.indexOf(id), 1);
      unlockScroll();
      if (opener?.isConnected) opener.focus();
    };
  }, [open, panelRef]);
}
