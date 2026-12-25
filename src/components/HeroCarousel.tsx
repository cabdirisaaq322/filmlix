'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import { Play, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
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

      {/* Hero text and buttons: z-index 2 */}
      <div className="absolute inset-x-0 bottom-0 z-[2] pb-14 px-6 sm:pb-24 lg:pb-32 lg:pl-14 pr-6">
        <div className="w-full max-w-3xl space-y-6 lg:space-y-8">
          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold text-white/80 sm:text-sm">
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
          <h1 className="line-clamp-2 text-4xl font-black tracking-tight text-white drop-shadow-[0_8px_40px_rgba(0,0,0,0.9)] sm:text-6xl lg:text-7xl lg:leading-[1.02] italic">
            {itemTitle}
          </h1>

          {/* Synopsis */}
          {currentItem.overview && (
            <p className="line-clamp-3 max-w-[46rem] text-sm leading-relaxed text-white/85 sm:text-base lg:text-lg">
              {currentItem.overview}
            </p>
          )}

          {/* Play button */}
          <button
            type="button"
            onClick={() => router.push(watchHref)}
            className="nf-focus inline-flex h-13 items-center justify-center gap-2.5 rounded-full bg-white px-8 text-sm font-black text-black shadow-[0_10px_36px_rgba(255,255,255,0.3)] transition-all duration-200 hover:scale-[1.04] hover:bg-white/95 active:scale-95 cursor-pointer"
            aria-label={`Play ${itemTitle}`}
          >
            <Play className="h-4.5 w-4.5 fill-current" aria-hidden="true" />
            <span>Play</span>
          </button>
        </div>
      </div>

      {/* Hover arrows */}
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
          className="absolute bottom-6 right-6 z-[3] flex items-center gap-2 lg:bottom-10 lg:right-16"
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
      <div className="absolute inset-x-0 bottom-0 z-[2] pb-14 px-6 sm:pb-24 lg:pb-32 lg:pl-14 pr-6">
        <div className="w-full max-w-3xl space-y-6 lg:space-y-8">
          <div className="h-12 w-1/3 rounded-xl bg-white/10 animate-pulse" />
          <div className="h-24 w-5/6 rounded-xl bg-white/10 animate-pulse" />
          <div className="h-16 w-2/3 rounded-lg bg-white/10 animate-pulse" />
          <div className="h-13 w-28 rounded-full bg-white/15 animate-pulse" />
        </div>
      </div>
    </section>
  );
}
