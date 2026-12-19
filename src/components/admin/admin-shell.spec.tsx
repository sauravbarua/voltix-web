// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AdminBreadcrumb } from '@/components/admin/admin-breadcrumb';
import { AdminShell } from '@/components/admin/admin-shell';

const nav = vi.hoisted(() => ({ pathname: '/admin/stock' }));

vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname }));
vi.mock('@/features/auth/session', () => ({
  useSession: () => ({
    status: 'user',
    user: { firstName: 'Camille', lastName: 'Martin', role: 'ADMIN' },
  }),
  endSession: vi.fn(),
}));

afterEach(cleanup);

function renderShell() {
  return render(
    <AdminShell>
      <AdminBreadcrumb current={{ label: 'Commande VX-1', href: '/admin/commandes/1' }} />
      <h1>Contenu</h1>
    </AdminShell>,
  );
}

describe('AdminShell', () => {
  it('shows the page label in the top bar', () => {
    renderShell();
    const crumb = screen.getByRole('navigation', { name: 'Fil d’Ariane' });
    expect(crumb.textContent).toContain('Administration');
    expect(crumb.textContent).toContain('Commande VX-1');
  });

  it('lists the seven sections and marks the current one', () => {
    renderShell();
    const links = within(screen.getByRole('navigation', { name: 'Administration' })).getAllByRole(
      'link',
    );
    expect(links.map((link) => link.textContent)).toEqual([
      'Tableau de bord',
      'Produits',
      'Catégories',
      'Marques',
      'Stock',
      'Commandes',
      'Avis',
    ]);
    const current = links.filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current.map((link) => link.textContent)).toEqual(['Stock']);
  });

  it('opens the menu drawer and closes it with Escape', () => {
    renderShell();
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));
    expect(screen.getByRole('dialog', { name: 'Menu d’administration' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('shows who is signed in', () => {
    renderShell();
    expect(screen.getByText('Camille Martin')).toBeTruthy();
    expect(screen.getByText('CM')).toBeTruthy();
  });
});
