'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Home, Film, Tv, Heart, User, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PillNavProps {
  className?: string;
}

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/movies', label: 'Movies', icon: Film },
  { href: '/tv', label: 'Shows', icon: Tv },
  { href: '/favorites', label: 'My List', icon: Heart },
] as const;

export function PillNav({ className }: PillNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <nav
        className={cn(
          'fixed top-0 left-0 right-0 z-40 pointer-events-none',
          scrolled ? 'shadow-[0_10px_30px_rgba(0,0,0,0.6)]' : ''
        )}
      >
        <div className="flex items-center justify-between gap-4">
          {/* Left Brand */}
          <div className="flex items-center pointer-events-auto px-4 sm:px-6 lg:px-12 py-3.5 lg:py-5">
            <Link
              href="/"
              aria-label="FilmFlix home"
              className="nf-focus group relative shrink-0 select-none whitespace-nowrap text-[20px] font-black uppercase tracking-[-0.04em] text-white transition-transform duration-300 hover:scale-105 sm:text-[23px] lg:text-[26px]"
            >
              <span className="text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">Film</span>
              <span className="text-[#e50914] drop-shadow-[0_2px_12px_rgba(229,9,20,0.45)]">Flix</span>
            </Link>
          </div>

          {/* Center Pill Nav */}
          <div className="hidden lg:flex items-center pointer-events-auto">
            <nav role="tablist" className="rounded-full p-1.5 gap-1 bg-white/[0.04] border border-white/[0.12] backdrop-blur-md shadow-lg">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    role="tab"
                    aria-selected={active}
                    className={cn(
                      'nf-focus relative flex items-center justify-center gap-1.5 rounded-full px-4.5 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200',
                      active
                        ? 'bg-white text-black font-semibold shadow-[0_4px_18px_rgba(255,255,255,0.25)]'
                        : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
                    )}
                  >
                    <Icon className={cn('h-4 w-4', active ? 'text-black' : '')} />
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
            </nav>
          </div>

          {/* Right Utility Icons */}
          <div className="hidden lg:flex items-center gap-2 pointer-events-auto px-4 sm:px-6 lg:px-12 py-3.5 lg:py-5">
            <button
              type="button"
              aria-label="Settings"
              className="nf-focus flex h-9 w-9 items-center justify-center rounded-full text-white/65 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <Settings className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </button>
            <button
              type="button"
              aria-label="Profile"
              className="nf-focus flex h-9 w-9 items-center justify-center rounded-full text-white/65 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
