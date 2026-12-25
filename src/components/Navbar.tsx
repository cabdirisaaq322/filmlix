'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, Trash2, Trophy, Film, Send, Menu, X, Heart, Home } from 'lucide-react';
import { clearContinueWatching } from '@/lib/history';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Home', external: false },
  { href: '/movies', label: 'Movies', external: false },
  { href: '/tv', label: 'Shows', external: false },
  { href: 'https://narutobox.site/', label: 'Anime', external: true },
  { href: '/favorites', label: 'My List', external: false },
] as const;

const MOBILE_MEDIA_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/movies', label: 'Movies' },
  { href: '/tv', label: 'TV Shows' },
  { href: 'https://narutobox.site/', label: 'Anime' },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const toggleMenu = () => setMenuOpen((open) => !open);
  const closeMenu = () => setMenuOpen(false);

  const handleGenre = () => {
    const base = pathname === '/movies' || pathname === '/tv' ? pathname : '/movies';
    const qs = new URLSearchParams(window.location.search);
    qs.delete('genre');
    qs.delete('page');
    const query = qs.toString();
    closeMenu();
    router.push(query ? `${base}?${query}` : base);
  };

  const handleClearHistory = () => {
    if (window.confirm('Clear your Continue Watching list?')) {
      clearContinueWatching();
      closeMenu();
    }
  };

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
        className="fixed top-0 left-0 right-0 z-50 pointer-events-none px-4 sm:px-6 lg:px-12 py-3.5 lg:py-5"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between gap-4">
          {/* Left Brand */}
          <div className="flex items-center pointer-events-auto">
            <Link
              href="/"
              aria-label="FilmFlix home"
              className="nf-focus group relative shrink-0 select-none whitespace-nowrap text-[20px] font-black uppercase tracking-[-0.04em] text-white transition-transform duration-300 hover:scale-105 sm:text-[23px] lg:text-[26px]"
            >
              <span className="text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">Film</span>
              <span className="text-[#e50914] drop-shadow-[0_2px_12px_rgba(229,9,20,0.45)]">Flix</span>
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
          {MOBILE_MEDIA_ITEMS.map(({ href, label }) => {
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

      {/* Backdrop */}
      <div
        onClick={closeMenu}
        aria-hidden="true"
        className={cn(
          'fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm transition-opacity duration-300',
          menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        )}
      />

      {/* Slide-out Menu Drawer */}
      <aside
        id="nf-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation Menu"
        className={cn(
          'fixed inset-y-0 right-0 z-[70] flex w-[min(380px,88vw)] flex-col overflow-y-auto overscroll-contain border-l border-white/10 bg-[#0b0c14]/95 p-5 shadow-2xl backdrop-blur-2xl transition-transform duration-300 ease-out sm:p-6',
          menuOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        aria-hidden={!menuOpen}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-600/20 text-[#e50914]">
              <Menu className="h-4 w-4" />
            </span>
            <span className="text-[16px] font-bold tracking-tight text-white">Menu</span>
          </div>
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="nf-focus flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1 py-4" aria-label="Main menu">
          {NAV_ITEMS.map(({ href, label }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={closeMenu}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'nf-focus flex items-center justify-between rounded-xl px-4 py-3 text-[14.5px] font-medium transition-all',
                  active
                    ? 'bg-gradient-to-r from-red-600/20 to-transparent text-white ring-1 ring-red-600/30'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                )}
              >
                <span>{label}</span>
                {active && <span className="h-2 w-2 rounded-full bg-[#e50914] shadow-[0_0_8px_#e50914]" aria-hidden="true" />}
              </Link>
            );
          })}

          <Link
            href="/search"
            onClick={closeMenu}
            className="nf-focus flex items-center gap-3 rounded-xl px-4 py-3 text-[14.5px] font-medium text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white"
          >
            <Search className="h-4 w-4 text-slate-400" />
            <span>Search</span>
          </Link>

          <Link
            href="/favorites"
            onClick={closeMenu}
            className="nf-focus flex items-center gap-3 rounded-xl px-4 py-3 text-[14.5px] font-medium text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white"
          >
            <Heart className="h-4 w-4 text-[#e50914]" />
            <span>My List</span>
          </Link>
        </nav>

        <div className="my-2 border-t border-white/[0.08]" />

        <div className="flex flex-col gap-1 py-2">
          <Link
            href="/rankings"
            onClick={closeMenu}
            className="nf-focus flex items-center gap-3 rounded-xl px-4 py-3 text-[14px] font-medium text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white"
          >
            <Trophy className="h-4 w-4 text-amber-400" />
            <span>Top 10 Charts</span>
          </Link>
          <button
            type="button"
            onClick={handleGenre}
            className="nf-focus flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[14px] font-medium text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white"
          >
            <Film className="h-4 w-4 text-slate-400" />
            <span>Browse Genres</span>
          </button>
        </div>

        <div className="my-2 border-t border-white/[0.08]" />

        <div className="flex flex-col gap-1 py-2">
          <button
            type="button"
            onClick={handleClearHistory}
            className="nf-focus flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[13.5px] font-medium text-slate-400 transition-all hover:bg-red-500/10 hover:text-red-300"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear Watch History</span>
          </button>

          <a
            href="https://t.me/filmflixoffi"
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
            className="nf-focus flex w-full items-center gap-3 rounded-xl px-4 py-3 text-[13.5px] font-medium text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white"
          >
            <Send className="h-4 w-4 text-sky-400" />
            <span>Telegram Channel</span>
          </a>
        </div>

        <div className="mt-auto pt-6 text-[12px] text-slate-500">
          <p className="font-semibold text-slate-400">FilmFlix Ultra</p>
          <p className="mt-0.5 text-slate-500">The premier destination for movies & series.</p>
        </div>
      </aside>
    </>
  );
}
