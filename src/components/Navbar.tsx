'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, Menu, X, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MenuDrawer } from './MenuDrawer';

const NAV_ITEMS = [
  { href: '/', label: 'Home', external: false },
  { href: '/movies', label: 'Movies', external: false },
  { href: '/tv', label: 'Shows', external: false },
  { href: '/favorites', label: 'My List', external: false },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const toggleMenu = () => setMenuOpen((open) => !open);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        data-scrolled={scrolled}
        className="hidden lg:block fixed top-0 inset-x-0 z-50 pointer-events-none px-4 sm:px-6 lg:px-12 py-3.5 lg:py-5"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between gap-4">
          {/* Left Brand */}
          <div className="flex items-center pointer-events-auto shrink-0 mr-2">
            <Link href="/" aria-label="FilmFlix home">
              <img
                src="/filmflix-logo.svg"
                alt="FilmFlix"
                className="block h-8 w-auto max-w-[200px] md:h-10 md:max-w-[250px] lg:h-11 lg:max-w-[280px] object-contain drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
              />
            </Link>
          </div>

          {/* Desktop Floating Glass Pill Nav (matches cinejoy.pk) */}
          <div className="hidden lg:flex items-center gap-3 pointer-events-auto">
            <nav
              role="tablist"
              className="glass-header flex items-center rounded-full p-1.5 gap-1"
              aria-label="Primary"
            >
              {NAV_ITEMS.map(({ href, label, external }) => {
                const active = !external && (href === '/' ? pathname === '/' : pathname.startsWith(href));
                const classes = cn(
                  'nf-focus relative flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200',
                  active
                    ? 'bg-white text-black font-semibold shadow-[0_4px_18px_rgba(255,255,255,0.25)]'
                    : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
                );
                if (external) {
                  return (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={classes}
                    >
                      <span>{label}</span>
                    </a>
                  );
                }
                return (
                  <Link
                    key={href}
                    href={href}
                    role="tab"
                    aria-selected={active}
                    aria-current={active ? 'page' : undefined}
                    className={classes}
                  >
                    {href === '/' && <Home className="h-4 w-4" aria-hidden="true" />}
                    <span>{label}</span>
                  </Link>
                );
              })}

              <span className="mx-1 h-5 w-px bg-white/15" aria-hidden="true" />

              <Link
                href="/search"
                aria-label="Search movies and series"
                className="nf-focus flex h-9 w-9 items-center justify-center rounded-full text-white/65 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                <Search className="h-[18px] w-[18px]" strokeWidth={2.2} />
              </Link>

              <button
                type="button"
                onClick={toggleMenu}
                aria-expanded={menuOpen}
                aria-controls="nf-menu"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                className="nf-focus flex h-9 w-9 items-center justify-center rounded-full text-white/65 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
              >
                {menuOpen ? <X className="h-[18px] w-[18px]" strokeWidth={2.2} /> : <Menu className="h-[18px] w-[18px]" strokeWidth={2.2} />}
              </button>
            </nav>
          </div>

          {/* Mobile / Tablet right pill controls */}
          <div className="flex lg:hidden items-center gap-2 pointer-events-auto">
            <Link
              href="/search"
              aria-label="Search movies and series"
              className="nf-focus glass-header flex h-9 w-9 items-center justify-center rounded-full text-white/80 hover:text-white"
            >
              <Search className="h-4 w-4" strokeWidth={2.2} />
            </Link>
            <button
              type="button"
              onClick={toggleMenu}
              aria-expanded={menuOpen}
              aria-controls="nf-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="nf-focus glass-header flex h-9 w-9 items-center justify-center rounded-full text-white/80 hover:text-white cursor-pointer"
            >
              {menuOpen ? <X className="h-4 w-4" strokeWidth={2.2} /> : <Menu className="h-4 w-4" strokeWidth={2.2} />}
            </button>
          </div>
        </div>

        <nav
          className="mt-2.5 grid h-10 grid-cols-4 items-center rounded-full glass-header px-2 pointer-events-auto lg:hidden"
          aria-label="Media categories"
        >
          {NAV_ITEMS.filter((i) => i.href !== '/favorites').map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'nf-focus relative flex h-7 items-center justify-center rounded-full whitespace-nowrap text-[12px] font-semibold transition-all',
                  active ? 'bg-white text-black' : 'text-white/70 hover:text-white'
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Slide-out Menu Drawer (mobile, tablet, and desktop) */}
      <MenuDrawer open={menuOpen} onClose={closeMenu} pathname={pathname} />
    </>
  );
}
