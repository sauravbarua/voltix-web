import { useEffect } from 'react';

export const UNSAVED_MESSAGE = 'Vous avez des modifications non enregistrées. Quitter cette page ?';

/**
 * While `active`, asks before the page is left: the browser's own prompt for reloads, tab closes
 * and external links, and a confirmation before an in-app link is followed. The back button
 * is not covered.
 */
export function useUnsavedWarning(active: boolean): void {
  useEffect(() => {
    if (!active) return undefined;

    function onBeforeUnload(event: BeforeUnloadEvent): void {
      event.preventDefault();
    }

    function onClick(event: MouseEvent): void {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      if ((link.target !== '' && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.href);
      // Other sites are covered by beforeunload; the same page is not a departure.
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search)
        return;
      if (!window.confirm(UNSAVED_MESSAGE)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }

    window.addEventListener('beforeunload', onBeforeUnload);
    // Capture phase, so it runs before the router's own click handler.
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [active]);
}
