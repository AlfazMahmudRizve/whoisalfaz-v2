'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, Search, Sun, Moon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const navLinks = [
    { name: 'Services', href: '/services/' },
    { name: 'Case Studies', href: '/case-studies/' },
    { name: 'Blog', href: '/blog/' },
    { name: 'Lab', href: '/labs/' },
    { name: 'Vault', href: '/store/' },
  ];

  const trackAuditClick = (label: string) => {
    if (typeof window !== 'undefined') {
      const globalWindow = window as unknown as Record<string, unknown>;
      if (typeof globalWindow.gtag === 'function') {
        (globalWindow.gtag as (...args: unknown[]) => void)('event', 'click_free_audit_nav', {
          event_category: 'Navigation',
          event_label: label
        });
      }
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#f7f4ee] dark:bg-[#161513] border-b border-black/10 dark:border-white/10 transition-colors duration-300">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between relative">

        {/* Logo Area */}
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/logo.png"
            alt="Logo"
            width={32}
            height={32}
            className="object-contain shrink-0"
            priority
          />
          <span className="font-medium text-sm text-[#1f1b16] dark:text-[#efe9de] transition-colors duration-300">
            whois<span className="text-teal-700 dark:text-teal-400">alfaz</span>.me
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-1 text-sm font-medium">
          {navLinks.map((link) => {
            const isActive = pathname === link.href || (pathname?.startsWith(link.href) && link.href !== '/');
            return (
              <Link
                key={link.name}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-2 rounded-lg transition-colors duration-200 ${
                  isActive
                    ? 'text-[#1f1b16] dark:text-[#efe9de]'
                    : 'text-[#5e554a] dark:text-[#aaa398] hover:text-[#1f1b16] dark:hover:text-[#efe9de]'
                }`}
              >
                {link.name}
              </Link>
            );
          })}

          {/* Search Icon Toggle */}
          <button
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className={`p-2 rounded-lg transition-colors duration-200 w-11 h-11 flex items-center justify-center cursor-pointer ${
              isSearchOpen
                ? 'text-[#1f1b16] dark:text-[#efe9de]'
                : 'text-[#5e554a] dark:text-[#aaa398] hover:text-[#1f1b16] dark:hover:text-[#efe9de]'
            }`}
            aria-label="Toggle Search"
          >
            <Search size={18} />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors text-[#5e554a] dark:text-[#aaa398] hover:text-[#1f1b16] dark:hover:text-[#efe9de] w-11 h-11 flex items-center justify-center cursor-pointer"
            aria-label="Toggle Theme"
          >
            {mounted ? (theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />) : <div className="w-[18px] h-[18px]" />}
          </button>
        </div>

        {/* CTA Buttons */}
        <div className="hidden lg:flex items-center gap-4">
          <Link
            href="/audit/"
            onClick={() => trackAuditClick('Free Audit Nav')}
            className="text-sm font-medium text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 transition-colors"
          >
            Free Audit
          </Link>
          <Link href="/contact/" className="h-11 px-4 inline-flex items-center justify-center bg-teal-700 hover:bg-teal-800 dark:bg-[#efe9de] dark:hover:bg-white text-white dark:text-[#161513] text-sm font-medium rounded-lg transition-colors">
            Work With Me
          </Link>
        </div>

        {/* Mobile Menu & Theme Toggle */}
        <div className="flex items-center gap-1 lg:hidden">
          <Link
            href="/audit/"
            onClick={() => trackAuditClick('Free Audit Tablet Header')}
            className="hidden sm:inline-flex px-3 py-2 text-sm font-medium text-teal-700 dark:text-teal-400 transition-colors"
          >
            Free Audit
          </Link>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors text-[#5e554a] dark:text-[#aaa398] w-11 h-11 flex items-center justify-center cursor-pointer"
            aria-label="Toggle Theme"
          >
            {mounted ? (theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />) : <div className="w-[18px] h-[18px]" />}
          </button>
          <button
            className="p-2 rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors text-[#1f1b16] dark:text-[#efe9de] w-11 h-11 flex items-center justify-center cursor-pointer"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Search Bar (Desktop) */}
      {isSearchOpen && (
        <div className="absolute top-[calc(100%+0.5rem)] left-1/2 -translate-x-1/2 w-full max-w-md px-4 hidden md:block">
          <div className="bg-[#fdfbf7] dark:bg-[#1c1a18] border border-black/10 dark:border-white/10 rounded-lg p-2 flex items-center gap-2">
            <Search size={16} className="text-[#7b7266] dark:text-[#8a847a] ml-2" />
            <form
              className="flex-1"
              onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                const target = e.currentTarget;
                const input = target.elements.namedItem('search') as HTMLInputElement;
                const query = input?.value;
                if (query) window.location.href = `/search/?q=${encodeURIComponent(query)}`;
              }}
            >
              <input
                name="search"
                autoFocus
                type="text"
                placeholder="Search"
                className="w-full bg-transparent border-none focus:ring-0 text-[#1f1b16] dark:text-[#efe9de] text-sm placeholder:text-[#7b7266] dark:placeholder:text-[#8a847a] h-10 outline-none"
              />
            </form>
            <button onClick={() => setIsSearchOpen(false)} className="p-2 text-[#7b7266] dark:text-[#8a847a] hover:text-[#1f1b16] dark:hover:text-[#efe9de]" aria-label="Close search">
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Menu Backdrop & Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop to close menu when clicking outside */}
          <div
            className="fixed inset-0 bg-black/60 z-40"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute top-[calc(100%+0.5rem)] left-4 right-4 sm:left-auto sm:right-6 w-[calc(100%-2rem)] sm:w-84 max-w-sm bg-[#fdfbf7] dark:bg-[#1c1a18] border border-black/10 dark:border-white/10 rounded-lg p-3 space-y-1 z-50">
            {/* Mobile Search Input */}
            <div className="px-2 pt-2 mb-2">
              <form
                className="relative"
                onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
                  e.preventDefault();
                  const target = e.currentTarget;
                  const input = target.elements.namedItem('searchMobile') as HTMLInputElement;
                  const query = input?.value;
                  if (query) window.location.href = `/search/?q=${encodeURIComponent(query)}`;
                }}
              >
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7b7266] dark:text-[#8a847a]" />
                <input
                  name="searchMobile"
                  type="text"
                  placeholder="Search"
                  className="w-full bg-[#efe9df] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 rounded-lg py-2 pl-9 pr-3 text-sm text-[#1f1b16] dark:text-[#efe9de] focus:outline-none focus:border-teal-700 transition-colors"
                />
              </form>
            </div>

            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="block px-4 py-3 rounded-lg text-[#5e554a] dark:text-[#aaa398] font-medium hover:text-[#1f1b16] dark:hover:text-[#efe9de] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
                onClick={() => setIsOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <div className="h-px bg-black/10 dark:bg-white/10 my-2 mx-2"></div>
            <Link
              href="/audit/"
              onClick={() => {
                setIsOpen(false);
                trackAuditClick('Free Audit Mobile Menu');
              }}
              className="block px-4 py-3 text-center text-sm font-medium text-teal-700 dark:text-teal-400 rounded-lg hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors mx-2 mb-2"
            >
              Free Audit
            </Link>
            <Link
              href="/contact/"
              className="h-11 mx-2 mb-2 flex items-center justify-center bg-teal-700 hover:bg-teal-800 dark:bg-[#efe9de] dark:hover:bg-white text-white dark:text-[#161513] text-sm font-medium rounded-lg transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Work With Me
            </Link>
          </div>
        </>
      )}
    </nav>
  );
}
