'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { MediaCard } from '@/components/MediaCard';
import { cn } from '@/lib/utils';

export interface CarouselRowProps {
  title: string;
  items: Array<{
    id: number;
    title?: string;
    name?: string;
    poster_path: string;
    vote_average: number;
    release_date?: string;
    first_air_date?: string;
    media_type: 'movie' | 'tv';
  }>;
  href?: string;
  headerRight?: React.ReactNode; // e.g. provider dropdown
  className?: string;
}

export function CarouselRow({
  title,
  items,
  href,
  headerRight,
  className,
}: CarouselRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState({ left: false, right: true });

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setScrollState({
      left: el.scrollLeft > 8,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 8,
    });
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState, items?.length]);

  const scrollBy = useCallback((direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    const page = el.clientWidth * 0.85;
    el.scrollBy({ left: direction === 'left' ? -page : page, behavior: 'smooth' });
  }, []);

  if (!items || items.length === 0) return null;

  return (
    <section className={cn('group/row relative mb-16', className)} aria-label={title}>
      <div className="nf-row-pad mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-xl font-black tracking-tight text-white/90 sm:text-[20px]">
          {title}
        </h2>
        <div className="flex items-center gap-2">
          {headerRight}
          {href && (
            <Link
              href={href}
              className="nf-focus group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/70 transition-all hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
            >
              <span>View All</span>
              <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      <div className="relative">
        <button
          onClick={() => scrollBy('left')}
          disabled={!scrollState.left}
          tabIndex={-1}
          aria-hidden={!scrollState.left}
          className={cn(
            'absolute top-1/2 -translate-y-1/2 left-2 z-30 hidden w-10 h-10 items-center justify-center rounded-full md:flex',
            'border border-white/10 bg-black/60 text-white backdrop-blur-md shadow-2xl transition-all duration-200',
            'hover:border-white/25 hover:bg-black/80 hover:scale-105 active:scale-95',
            'opacity-0 group-hover/row:opacity-100 disabled:pointer-events-none disabled:opacity-0'
          )}
          aria-label={`Scroll ${title} left`}
        >
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={updateScrollState}
          className="no-scrollbar nf-row-pad flex gap-4 overflow-x-auto scroll-smooth pb-6 pt-2 items-start isolate"
          style={{
            maskImage: 'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
          }}
        >
          {items.map((item) => (
            <div key={`${item.media_type}-${item.id}`} className="flex-none w-[170px] lg:w-[220px]">
              <MediaCard {...item} />
            </div>
          ))}
        </div>

        <button
          onClick={() => scrollBy('right')}
          disabled={!scrollState.right}
          tabIndex={-1}
          aria-hidden={!scrollState.right}
          className={cn(
            'absolute top-1/2 -translate-y-1/2 right-2 z-30 hidden w-10 h-10 items-center justify-center rounded-full md:flex',
            'border border-white/10 bg-black/60 text-white backdrop-blur-md shadow-2xl transition-all duration-200',
            'hover:border-white/25 hover:bg-black/80 hover:scale-105 active:scale-95',
            'opacity-0 group-hover/row:opacity-100 disabled:pointer-events-none disabled:opacity-0'
          )}
          aria-label={`Scroll ${title} right`}
        >
          <ChevronRight className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
