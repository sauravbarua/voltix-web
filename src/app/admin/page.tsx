import { redirect } from 'next/navigation';

import { ADMIN_ORDERS_PATH } from '@/features/admin/paths';

// Placeholder until the dashboard exists (Phase 14).
export default function AdminHomePage(): never {
  redirect(ADMIN_ORDERS_PATH);
}
