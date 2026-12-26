'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Home, Film, Tv, Heart, Search, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MenuDrawer } from './MenuDrawer';

interface DockItem {
  href: string;
  label: string;
  icon: React.ElementType;
  action?: 'openMenu';
  external?: boolean;
}

const DOCK_ITEMS: DockItem[] = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/movies', label: 'Movies', icon: Film },
  { href: '/tv', label: 'TV Shows', icon: Tv },
  { href: '/favorites', label: 'Watchlist', icon: Heart },
  { href: '/search', label: 'Search', icon: Search },
  { href: '/anime', label: 'Anime', icon: Film },
  { href: '/settings', label: 'Settings', icon: Settings, action: 'openMenu' },
];

interface BottomFloatingDockProps {
  hide?: boolean;
  tint?: string; // hex color, e.g. '#d97706'
}

export function BottomFloatingDock({
  hide = false,
  tint,
}: BottomFloatingDockProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (item: DockItem) => {
    if (item.external) return false;
    return item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
  };

  const handleItemClick = (item: DockItem) => {
    if (item.action === 'openMenu') {
      setMenuOpen(true);
      return;
    }
    setMenuOpen(false);
    router.push(item.href);
  };

  if (hide) return null;

  // Derive dock surface tint from palette dominant color
  const surfaceBg = tint
    ? `rgba(${hexToRgb(tint).join(', ')}, 0.75)`
    : 'rgba(11, 12, 20, 0.75)';
  const borderColor = tint ? `${tint}40` : 'white/10';
  const activeShadow = tint
    ? `0 0 16px ${hexToRgbWithAlpha(tint, 0.35)}`
    : '0 0 12px rgba(255,255,255,0.25)';

  return (
    <>
      <nav
        className={cn(
          'fixed left-1/2 -translate-x-1/2 bottom-[calc(16px+env(safe-area-inset-bottom))] lg:hidden z-[90] flex w-[min(90vw,460px)] items-center justify-between rounded-full border px-4 py-2.5 shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-md select-none',
          `border-${tint ? 'white/20' : 'white/10'}`,
          tint ? `bg-[${surfaceBg}]` : 'bg-[#0b0c14]/70',
          tint ? `shadow-[${activeShadow}]` : 'shadow-[0_10px_40px_rgba(0,0,0,0.6)]',
        )}
        aria-label="Bottom navigation dock"
        style={{ borderColor }}
      >
        {DOCK_ITEMS.map((item) => {
          const active = isActive(item);
          const Comp = item.icon;
          return (
            <button
              key={item.href}
              type="button"
              onClick={() => handleItemClick(item)}
              aria-label={item.label}
              aria-pressed={active || menuOpen}
              className={cn(
                'relative flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded-full transition-colors duration-200',
                active
                  ? 'text-white bg-white/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              )}
            >
              <Comp className="h-5 w-5" aria-hidden="true" />
              <span className="text-[10px] font-medium leading-none uppercase tracking-tighter">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      <MenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} pathname={pathname} />
    </>
  );
}

function hexToRgb(hex: string): [number, number, number] | [0, 0, 0] {
  const m = hex.replace('#', '').match(/[\\da-f]{2}/gi);
  if (!m) return [0, 0, 0];
  return [parseInt(m[0], 16), parseInt(m[1], 16), parseInt(m[2], 16)] as [number, number, number];
}

function hexToRgbWithAlpha(hex: string, alpha: number): string {
  const rgb = hexToRgb(hex);
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}
