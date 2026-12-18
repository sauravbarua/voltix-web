'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { genericMessage } from '@/features/auth/error-messages';
import { endSession, useSession } from '@/features/auth/session';
import { routes } from '@/lib/routes';

const ITEM = 'flex min-h-12 w-full items-center border-b border-line text-left font-bold';

/** The account part of the mobile drawer. `onDone` closes the drawer. */
export function MobileAccountLinks({ onDone }: { onDone: () => void }) {
  const session = useSession();

  async function signOut() {
    try {
      await endSession();
      onDone();
    } catch (error) {
      toast.error(genericMessage(error));
    }
  }

  if (session.status !== 'user') {
    return (
      <>
        <Link href={routes.login} className={ITEM}>
          Se connecter
        </Link>
        <Link href={routes.register} className={ITEM}>
          Créer un compte
        </Link>
      </>
    );
  }

  return (
    <>
      <p className="flex min-h-12 items-center border-b border-line text-muted">
        Bonjour, {session.user.firstName}
      </p>
      <Link href={routes.account} className={ITEM}>
        Mon compte
      </Link>
      <Link href={routes.orders} className={ITEM}>
        Mes commandes
      </Link>
      <button type="button" className={ITEM} onClick={() => void signOut()}>
        Déconnexion
      </button>
    </>
  );
}
