'use client';

import Link from 'next/link';
import { X, Home, Film, Tv, Heart, Search, Settings, Trophy, Send, Trash2, Menu } from 'lucide-react';
import { clearContinueWatching } from '@/lib/history';
import { cn } from '@/lib/utils';

const DRAWER_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/movies', label: 'Movies', icon: Film },
  { href: '/tv', label: 'TV Shows', icon: Tv },
  { href: '/anime', label: 'Anime', icon: Film },
  { href: '/favorites', label: 'My List', icon: Heart },
] as const;

interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  pathname: string;
}

export function MenuDrawer({ open, onClose, pathname }: MenuDrawerProps) {
  if (!open) return null;

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm transition-opacity duration-300 pointer-events-auto opacity-100"
      />

      <aside
        id="menu-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="fixed inset-y-0 right-0 z-[90] flex w-[min(380px,88vw)] flex-col overflow-y-auto border-l border-white/10 bg-[#0b0c14]/95 p-5 shadow-2xl backdrop-blur-2xl transition-transform duration-300 ease-out sm:p-6 translate-x-0"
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
            onClick={onClose}
            aria-label="Close menu"
            className="nf-focus flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1 py-4" aria-label="Main menu">
          {DRAWER_ITEMS.map(({ href, label, icon: Comp }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'nf-focus flex items-center justify-between rounded-xl px-4 py-3 text-[14.5px] font-medium transition-all',
                  active
                    ? 'bg-gradient-to-r from-red-600/20 to-transparent text-white ring-1 ring-red-600/30'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                )}
              >
                <Comp className={cn('h-4 w-4 shrink-0', active ? 'text-white' : 'text-slate-400')} />
                <span>{label}</span>
                {active && (
                  <span className="h-2 w-2 rounded-full bg-[#e50914] shadow-[0_0_8px_#e50914]" aria-hidden="true" />
                )}
              </Link>
            );
          })}

          <Link
            href="/search"
            onClick={onClose}
            className="nf-focus flex items-center gap-3 rounded-xl px-4 py-3 text-[14.5px] font-medium text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white"
          >
            <Search className="h-4 w-4 text-slate-400" />
            <span>Search</span>
          </Link>

          <Link
            href="/favorites"
            onClick={onClose}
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
            onClick={onClose}
            className="nf-focus flex items-center gap-3 rounded-xl px-4 py-3 text-[14px] font-medium text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white"
          >
            <Trophy className="h-4 w-4 text-amber-400" />
            <span>Top 10 Charts</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              onClose();
            }}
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
            onClick={() => {
              if (window.confirm('Clear your Continue Watching list?')) {
                clearContinueWatching();
              }
              onClose();
            }}
            className="nf-focus flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[13.5px] font-medium text-slate-400 transition-all hover:bg-red-500/10 hover:text-red-300"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear Watch History</span>
          </button>

          <a
            href="https://t.me/filmflixoffi"
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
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
