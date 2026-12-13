'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * Site chrome gate for the bare /audit/embed/ route: Navbar, Footer and
 * the chat widget render everywhere except inside the fasttools.me
 * iframe embed, where nav links would navigate the frame to SAMEORIGIN
 * pages and blank it. Children stay server-rendered; this only decides
 * whether they render at all.
 */
export default function HideInAuditEmbed({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname()?.toLowerCase();
  if (pathname === '/audit/embed' || pathname === '/audit/embed/') {
    return null;
  }
  return <>{children}</>;
}
