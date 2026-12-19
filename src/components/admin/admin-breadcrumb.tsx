'use client';

import { createContext, useContext } from 'react';
import { createPortal } from 'react-dom';

/** The element of the top bar that shows the current page; set by the shell. */
export const CrumbSlotContext = createContext<HTMLElement | null>(null);

interface AdminBreadcrumbProps {
  /** Not shown any more: the top bar always reads "Administration / <page>". */
  trail?: readonly { label: string; href: string }[];
  current: { label: string; href: string };
}

/** Renders nothing in the page: it puts the page label in the admin top bar. */
export function AdminBreadcrumb({ current }: AdminBreadcrumbProps) {
  const slot = useContext(CrumbSlotContext);
  return slot ? createPortal(current.label, slot) : null;
}
