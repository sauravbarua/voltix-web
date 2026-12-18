'use client';

import { User } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Popover } from '@/components/layout/popover';
import { Button } from '@/components/ui/button';
import { genericMessage } from '@/features/auth/error-messages';
import { endSession, useSession } from '@/features/auth/session';
import { routes } from '@/lib/routes';

const TRIGGER = 'flex min-h-11 items-center gap-2 rounded-full px-3 hover:bg-soft';
const ITEM = 'flex min-h-11 w-full items-center rounded-xl px-3 text-left font-bold hover:bg-soft';

export function AccountMenu() {
  const session = useSession();

  async function signOut() {
    try {
      await endSession();
    } catch (error) {
      toast.error(genericMessage(error));
    }
  }

  if (session.status !== 'user') {
    // Also shown while the session loads, so signed-out visitors never see a flash.
    return (
      <Popover
        triggerClassName={TRIGGER}
        panelClassName="w-72 p-2"
        trigger={
          <>
            <User className="size-[22px]" aria-hidden="true" />
            <span className="sr-only text-sm font-bold xl:not-sr-only">Se connecter</span>
          </>
        }
      >
        <div className="flex flex-col gap-3 p-3">
          <p className="font-bold">Bienvenue chez Voltix</p>
          <Button asChild size="sm" className="w-full">
            <Link href={routes.login}>Se connecter</Link>
          </Button>
          <Link
            href={routes.register}
            className="inline-flex min-h-11 items-center justify-center font-bold underline underline-offset-4 hover:text-accent"
          >
            Créer un compte
          </Link>
        </div>
      </Popover>
    );
  }

  const { user } = session;
  return (
    <Popover
      triggerClassName={TRIGGER}
      panelClassName="w-72 p-2"
      trigger={
        <>
          <User className="size-[22px]" aria-hidden="true" />
          <span className="sr-only text-sm font-bold xl:not-sr-only">{user.firstName}</span>
        </>
      }
    >
      <div className="flex flex-col p-1">
        <p className="px-3 py-2 font-bold">Bonjour, {user.firstName}</p>
        <Link href={routes.account} className={ITEM}>
          Mon compte
        </Link>
        <Link href={routes.orders} className={ITEM}>
          Mes commandes
        </Link>
        {user.role === 'ADMIN' ? (
          <Link href={routes.admin} className={ITEM}>
            Administration
          </Link>
        ) : null}
        <button type="button" className={ITEM} onClick={() => void signOut()}>
          Déconnexion
        </button>
      </div>
    </Popover>
  );
}
