'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { X, Home, Film, Tv, Heart, Search, Trophy, Send, Trash2, Menu } from 'lucide-react';
import { clearContinueWatching } from '@/lib/history';
import { cn } from '@/lib/utils';

interface DrawerItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

const DRAWER_ITEMS: DrawerItem[] = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/movies', label: 'Movies', icon: Film },
  { href: '/tv', label: 'TV Shows', icon: Tv },
  { href: '/favorites', label: 'My List', icon: Heart },
  { href: '/search', label: 'Search', icon: Search },
];

const BROWSE_ITEMS: { href: string; label: string; icon: React.ElementType }[] = [
  { href: '/rankings', label: 'Top 10 Charts', icon: Trophy },
  { href: '/genre/action', label: 'Browse Genres', icon: Film },
];

interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  pathname: string;
}

export function MenuDrawer({ open, onClose, pathname }: MenuDrawerProps) {
  if (!open) return null;

  const router = useRouter();

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const handleItemClick = (e: React.MouseEvent, item: DrawerItem) => {
    e.preventDefault();
    router.push(item.href);
  };

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm transition-opacity duration-300 pointer-events-auto opacity-100"
      />

      <aside
        id="menu-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="fixed inset-y-0 right-0 z-[90] flex w-[min(400px,92vw)] flex-col overflow-y-auto border-l border-white/10 bg-[#0b0c12]/85 backdrop-blur-xl sm:p-6 transition-transform duration-300 ease-out translate-x-0"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06]">
              <Menu className="h-4 w-4 text-slate-300" aria-hidden="true" />
            </span>
            <span className="text-[16px] font-bold tracking-tight text-white">Menu</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="nf-focus flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1 py-4" aria-label="Main menu">
          {DRAWER_ITEMS.map((item) => {
            const active = isActive(item.href);
            const Comp = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleItemClick(e, item)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex items-center justify-between rounded-xl px-4 py-3 text-[14.5px] font-medium transition-all duration-200',
                  active
                    ? 'bg-white/[0.10] border border-white/15 text-white shadow-[0_0_10px_rgba(255,255,255,0.06)]'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white hover:border-white/20',
                )}
              >
                <div className="flex items-center gap-3">
                  {active && (
                    <span className="w-1 h-1 bg-white rounded-r-full shrink-0" aria-hidden="true" />
                  )}
                  <Comp className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="my-2 border-t border-white/[0.08]" />

        <div className="flex flex-col gap-1 py-2">
          {BROWSE_ITEMS.map((item) => {
            const active = isActive(item.href);
            const Comp = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleItemClick(e, item)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex items-center justify-between rounded-xl px-4 py-3 text-[14px] font-medium transition-all duration-200',
                  active
                    ? 'bg-white/[0.10] border border-white/15 text-white shadow-[0_0_10px_rgba(255,255,255,0.06)]'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white hover:border-white/20',
                )}
              >
                <div className="flex items-center gap-3">
                  {active && (
                    <span className="w-1 h-1 bg-white rounded-r-full shrink-0" aria-hidden="true" />
                  )}
                  <Comp className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1">{item.label}</span>
                </div>
              </Link>
            );
          })}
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
            className="nf-focus flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[13.5px] font-medium text-slate-400 transition-all hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <Trash2 className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="flex-1">Clear Watch History</span>
          </button>

          <a
            href="https://t.me/filmflixoffi"
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="nf-focus flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[13.5px] font-medium text-slate-300 transition-all hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <Send className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="flex-1">Telegram Channel</span>
          </a>
        </div>

        <div className="mt-auto pt-8 pb-[calc(96px+env(safe-area-inset-bottom))] text-[11px] text-slate-500">
          <p className="font-semibold text-slate-400">FilmFlix Ultra</p>
          <p className="mt-0.5 text-slate-500">The premier destination for movies & series.</p>
        </div>
      </aside>
    </>
  );
}
