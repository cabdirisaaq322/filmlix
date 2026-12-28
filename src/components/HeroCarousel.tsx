'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import { Play, Star, ChevronLeft, ChevronRight, Plus, Info, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toggleFavorite, isFavorite } from '@/lib/favorites';
import { getBackdropUrl } from '@/lib/tmdb';

interface HeroItem {
  id: number;
  title: string;
  name?: string;
  overview: string;
  backdrop_path: string | null;
  poster_path: string | null;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  media_type: 'movie' | 'tv';
  genre_ids: number[];
}

interface HeroCarouselProps {
  items: HeroItem[];
}

export function HeroCarousel({ items }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inWatchlist, setInWatchlist] = useState(false);
  const router = useRouter();

  const currentItem = items[activeIndex];

  if (!items.length || !currentItem) return null;

  const itemTitle = currentItem.title || currentItem.name || 'Featured Title';
  const itemYear =
    currentItem.release_date?.slice(0, 4) || currentItem.first_air_date?.slice(0, 4) || '';
  const isSeries = currentItem.media_type === 'tv';
  const backdropUrl = currentItem.backdrop_path
    ? getBackdropUrl(currentItem.backdrop_path, 'original')
    : '';
  const watchHref = `/watch/${currentItem.media_type}/${currentItem.id}?mode=watch`;
  const infoHref = `/watch/${currentItem.media_type}/${currentItem.id}?mode=info`;

  const goToNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  const goToPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const timer = setInterval(goToNext, 7000);
    return () => clearInterval(timer);
  }, [paused, items.length, goToNext]);

  useEffect(() => {
    setInWatchlist(isFavorite(currentItem.media_type, currentItem.id));
  }, [currentItem.media_type, currentItem.id]);

  return (
    <section
      className="relative z-[0] h-screen min-h-[720px] w-full overflow-hidden bg-[#0a0a0a] select-none group"
      aria-label="Featured billboard"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') goToPrev();
        if (e.key === 'ArrowRight') goToNext();
      }}
      tabIndex={0}
    >
      {/* Hero image: full-bleed, no overlays, no brightness filter */}
      <div className="absolute inset-0 z-[0]">
        <img
          key={currentItem.id}
          src={backdropUrl || 'https://placehold.co/1920x1080/0a0a0a/ffffff?text=Featured'}
          alt={itemTitle}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="h-full w-full object-cover object-center opacity-100 z-[0]"
        />
      </div>

      {/* Bottom gradient only */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none bg-[linear-gradient(to_top,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0)_40%)]"
        aria-hidden="true"
      />

      {/* Hero text and buttons: z-index 2.
          Mobile/tablet: full-screen centered overlay.
          Desktop (lg+): bottom-left aligned. */}
      <div className={cn(
        'z-[2] pointer-events-auto select-none',
        // Mobile & tablet: center everything horizontally & vertically
        'absolute inset-0 flex flex-col items-center justify-center gap-6 px-4 py-4',
        // Desktop: bottom-left aligned
        'lg:absolute lg:inset-x-0 lg:bottom-0 lg:flex lg:flex-col lg:items-start lg:justify-end lg:gap-8 lg:px-6 lg:py-32 lg:pl-14 pr-6 !lg:pb-14'
      )}
    >
        {/* Metadata */}
        <div
          className={cn(
            'flex flex-wrap justify-center items-center gap-2.5 text-xs font-bold text-white/80 sm:text-sm',
            'lg:justify-start'
          )}
        >
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
            {isSeries ? 'Series' : 'Movie'}
          </span>
          {itemYear && <span>{itemYear}</span>}
          {currentItem.vote_average > 0 && (
            <>
              <span className="h-1 w-1 rounded-full bg-white/40" aria-hidden="true" />
              <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                {currentItem.vote_average.toFixed(1)}
              </span>
            </>
          )}
          <span className="h-1 w-1 rounded-full bg-white/40" aria-hidden="true" />
          <span className="text-white/70 uppercase tracking-[0.12em] text-[10px]">HD</span>
        </div>

        {/* Title */}
        <h1
          className={cn(
            'line-clamp-2 text-center font-black tracking-tight text-white drop-shadow-[0_8px_40px_rgba(0,0,0,0.9)] italic',
            'text-4xl sm:text-6xl',
            'lg:text-left lg:text-7xl lg:leading-[1.02]'
          )}
        >
          {itemTitle}
        </h1>

        {/* Synopsis */}
        {currentItem.overview && (
          <p
            className={cn(
              'text-center max-w-2xl line-clamp-3 leading-relaxed text-white/85',
              'text-sm sm:text-base',
              'lg:text-left lg:max-w-[46rem] lg:text-lg'
            )}
          >
            {currentItem.overview}
          </p>
        )}

        {/* Action row: Play button + divider + dark translucent pill capsule (+ / i) */}
        <div
          className={cn(
            'flex items-center gap-4 justify-center flex-wrap',
            'lg:justify-start'
          )}
        >
          {/* Solid white pill Play button */}
          <button
            type="button"
            onClick={() => router.push(watchHref)}
            className="nf-focus inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-black text-black shadow-[0_8px_24px_rgba(255,255,255,0.25)] transition-all hover:scale-[1.03] hover:bg-white/95 active:scale-95 cursor-pointer"
            aria-label={`Play ${itemTitle}`}
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Play</span>
          </button>

          {/* Thin 1px vertical divider */}
          <span className="h-9 w-px bg-white/20" aria-hidden="true" />

          {/* Dark translucent pill capsule: + (watchlist) and i (details) separated by divider */}
          <div className="inline-flex items-center rounded-full border border-white/15 bg-black/60 px-1 py-1 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => {
                const next = toggleFavorite({
                  type: currentItem.media_type,
                  id: currentItem.id,
                  title: currentItem.title || currentItem.name || 'Unknown',
                  poster_path: currentItem.poster_path,
                });
                setInWatchlist(next);
              }}
              aria-label={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200',
                inWatchlist
                  ? 'text-emerald-400 bg-white/10 shadow-[0_0_10px_rgba(52,211,153,0.35)]'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
              )}
            >
              {inWatchlist ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            </button>
            <span className="mx-1 h-3 w-px bg-white/20" aria-hidden="true" />
            <button
              type="button"
              onClick={() => router.push(infoHref)}
              aria-label="Details"
              className="flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 text-slate-300 hover:text-white hover:bg-white/[0.08]"
            >
              <Info className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Hover arrows (desktop only) */}
      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Previous title"
            className="hidden lg:flex absolute left-4 top-1/2 -translate-y-1/2 z-[3] h-13 w-13 items-center justify-center rounded-full bg-black/30 text-white/85 backdrop-blur-md opacity-0 transition-all duration-300 hover:bg-black/60 hover:text-white group-hover:opacity-100 cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label="Next title"
            className="hidden lg:flex absolute right-4 top-1/2 -translate-y-1/2 z-[3] h-13 w-13 items-center justify-center rounded-full bg-black/30 text-white/85 backdrop-blur-md opacity-0 transition-all duration-300 hover:bg-black/60 hover:text-white group-hover:opacity-100 cursor-pointer"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </>
      )}

      {/* Slide dots */}
      {items.length > 1 && (
        <div
          className={cn(
            'absolute z-[3] flex items-center gap-2',
            // Mobile/tablet: centered bottom
            'bottom-4 left-1/2 -translate-x-1/2',
            // Desktop: bottom-right
            'lg:bottom-6 lg:right-16 lg:left-auto lg:translate-x-0'
          )}
          role="tablist"
          aria-label="Featured slides"
        >
          {items.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`Show ${slide.title || slide.name}`}
              aria-selected={i === activeIndex}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
                i === activeIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/35 hover:bg-white/60'
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function HeroCarouselSkeleton() {
  return (
    <section className="relative z-[0] h-screen min-h-[720px] w-full bg-[#0a0a0a]" aria-label="Featured billboard loading">
      <div className="absolute inset-0 z-[0] bg-[#141414] animate-pulse" />
      <div className="absolute inset-0 z-[1] pointer-events-none bg-[linear-gradient(to_top,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0)_40%)]" />
      <div className={cn(
        'z-[2] pointer-events-auto select-none',
        'absolute inset-0 flex flex-col items-center justify-center gap-6 px-4 py-4',
        'lg:absolute lg:inset-x-0 lg:bottom-0 lg:flex lg:flex-col lg:items-start lg:justify-end lg:gap-8 lg:px-6 lg:py-32 lg:pl-14 pr-6 !lg:pb-14'
      )}>
        <div className="h-12 w-1/3 rounded-xl bg-white/10 animate-pulse" />
        <div className="h-24 w-5/6 rounded-xl bg-white/10 animate-pulse" />
        <div className="h-16 w-2/3 rounded-lg bg-white/10 animate-pulse" />
        <div className="h-13 w-28 rounded-full bg-white/15 animate-pulse" />
      </div>
    </section>
  );
}
