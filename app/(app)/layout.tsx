'use client';

import { AppLayout } from '@/components/layout/app-layout';

/**
 * Persistent layout for all authenticated routes
 * Prevents remounting of navigation and preserved sidebar state
 */
export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppLayout>{children}</AppLayout>;
}
