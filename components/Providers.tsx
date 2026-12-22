'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { LazyMotion } from 'framer-motion';
import { usePathname } from 'next/navigation';

const loadFeatures = () =>
  import('framer-motion').then((res) => res.domAnimation);

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isStudio = pathname?.startsWith('/studio');

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      {isStudio ? (
        children
      ) : (
        <LazyMotion features={loadFeatures} strict>
          {children}
        </LazyMotion>
      )}
    </ThemeProvider>
  );
}
