'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import { Play, Plus, Info, ChevronLeft, ChevronRight, Star, Clapperboard, Film, Tv } from 'lucide-react';
import Link from 'next/link';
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

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/movies', label: 'Movies', icon: 'film' },
  { href: '/tv', label: 'Shows', icon: 'tv' },
  { href: '/favorites', label: 'My List', icon: 'heart' },
] as const;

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

  return (
    <section
      className="relative z-0 h-screen min-h-[720px] w-full overflow-hidden bg-[#14100a] select-none group"
      aria-label="Featured billboard"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') goToPrev();
        if (e.key === 'ArrowRight') goToNext();
      }}
      tabIndex={0}
    >
      {/* Full-bleed widescreen backdrop (16:9) */}
      <picture className="absolute inset-0 block h-full w-full">
        {backdropUrl && <source media="(min-width: 640px)" srcSet={backdropUrl} />}
        <img
          key={currentItem.id}
          src={backdropUrl || 'https://placehold.co/1920x1080/2a1e16/ffffff?text=Featured'}
          alt={itemTitle}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="h-full w-full object-cover object-center transition-opacity duration-700"
        />
      </picture>

      {/* Dark bottom vignette + amber top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#14100a]/40 to-[#14100a]/95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[30vh] bg-gradient-to-b from-[#5a3a1a]/20 to-transparent"
      />

      {/* Top floating glassmorphic pill navigation bar */}
      <div className="absolute top-0 left-0 right-0 z-20 px-6 sm:px-10 py-3.5 lg:py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Top-left clapperboard icon + brand */}
          <div className="flex items-center gap-2">
            <Clapperboard className="h-5 w-5 text-amber-400 drop-shadow-[0_0_10px_rgba(229,9,20,0.6)]" aria-hidden="true" />
            <span className="font-black text-[18px] uppercase tracking-tighter text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-[21px]">
              Film<span className="text-[#e50914]">Flix</span>
            </span>
          </div>

          {/* Center pill nav */}
          <div className="hidden lg:flex items-center gap-1">
            <nav role="tablist" className="glass-header flex items-center rounded-full p-1.5 gap-1 border border-white/12">
              {NAV_ITEMS.map(({ href, label, icon }) => {
                const Icon =
                  icon === 'home' ? Clapperboard : icon === 'film' ? Film : icon === 'tv' ? Tv : Plus;
                const active = href === '/' ? window.location.pathname === '/' : window.location.pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    role="tab"
                    aria-selected={active}
                    className={cn(
                      'nf-focus relative flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200',
                      active
                        ? 'bg-white text-black font-semibold shadow-[0_4px_18px_rgba(255,255,255,0.25)]'
                        : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
                    )}
                  >
                    <Icon className={cn('h-4 w-4', active ? 'text-black' : '')} />
                    <span className="hidden sm:inline">{label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right utilities: search, settings */}
          <div className="flex items-center gap-2">
            <button className="nf-focus flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/[0.08] hover:text-white">
              <Plus className="h-4 w-4" aria-label="Settings" />
            </button>
          </div>
        </div>
      </div>

      {/* Left-aligned action row + editorial content (bottom-left) */}
      <div className="absolute inset-x-0 bottom-0 z-20 pb-14 px-6 sm:pb-24 lg:pb-32 lg:pl-14 pr-6">
        <div className="w-full max-w-3xl space-y-6 lg:space-y-8">
          {/* Metadata: type + year + rating */}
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

          {/* Big bold title */}
          <h1 className="line-clamp-2 text-4xl font-black tracking-tight text-white drop-shadow-[0_8px_40px_rgba(0,0,0,0.9)] sm:text-6xl lg:text-7xl lg:leading-[1.02] italic">
            {itemTitle}
          </h1>

          {/* Synopsis */}
          {currentItem.overview && (
            <p className="line-clamp-3 max-w-[46rem] text-sm leading-relaxed text-white/85 sm:text-base lg:text-lg">
              {currentItem.overview}
            </p>
          )}

          {/* Action row: solid white Play + translucent dark split pill (+ i) */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => router.push(watchHref)}
              className="nf-focus inline-flex h-13 items-center justify-center gap-2.5 rounded-full bg-white px-8 text-sm font-black text-black shadow-[0_10px_36px_rgba(255,255,255,0.3)] transition-all duration-200 hover:scale-[1.04] hover:bg-white/95 active:scale-95 cursor-pointer"
              aria-label={`Play ${itemTitle}`}
            >
              <Play className="h-4.5 w-4.5 fill-current" aria-hidden="true" />
              <span>Play</span>
            </button>
            <button
              type="button"
              className="nf-focus inline-flex h-13 items-center justify-center gap-2 rounded-full border border-white/20 bg-black/45 px-8 text-sm font-bold text-white backdrop-blur-md transition-all duration-200 hover:bg-white/[0.12] hover:border-white/35 active:scale-95 cursor-pointer"
              aria-label={`More info about ${itemTitle}`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <Info className="h-4 w-4 ml-1" aria-hidden="true" />
              <span>More</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hover arrows */}
      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Previous title"
            className="hidden lg:flex absolute left-4 top-1/2 -translate-y-1/2 z-30 h-13 w-13 items-center justify-center rounded-full bg-black/30 text-white/85 backdrop-blur-md opacity-0 transition-all duration-300 hover:bg-black/60 hover:text-white group-hover:opacity-100 cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label="Next title"
            className="hidden lg:flex absolute right-4 top-1/2 -translate-y-1/2 z-30 h-13 w-13 items-center justify-center rounded-full bg-black/30 text-white/85 backdrop-blur-md opacity-0 transition-all duration-300 hover:bg-black/60 hover:text-white group-hover:opacity-100 cursor-pointer"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </>
      )}

      {/* Slide dots */}
      {items.length > 1 && (
        <div
          className="absolute bottom-6 right-6 z-30 flex items-center gap-2 lg:bottom-10 lg:right-16"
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

      {/* Poster thumbnails of other movies */}
      {items.length > 1 && (
        <div className="absolute bottom-6 left-6 z-30 flex items-center gap-2 overflow-x-auto max-w-[70%] lg:bottom-10 lg:left-14">
          {items.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`Show ${slide.title || slide.name}`}
              className={cn(
                'shrink-0 rounded-md overflow-hidden border-2 transition-all duration-200 cursor-pointer',
                i === activeIndex
                  ? 'border-white scale-110 shadow-[0_0_12px_rgba(255,255,255,0.5)]'
                  : 'border-white/20 opacity-60 hover:opacity-100 hover:border-white/40'
              )}
            >
              <img
                src={slide.poster_path ? `https://image.tmdb.org/t/p/w92${slide.poster_path}` : 'https://placehold.co/92x138/1a140c/ffffff?text=?'}
                alt={slide.title || slide.name || 'Movie'}
                className="h-[56px] w-[38px] object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function HeroCarouselSkeleton() {
  return (
    <section className="relative z-0 h-screen min-h-[720px] w-full bg-[#14100a]" aria-label="Featured billboard loading">
      <div className="absolute inset-0 bg-[#1a140c] animate-pulse" />
      <div className="absolute bottom-0 left-0 right-0 z-20 pb-14 px-6 sm:pb-24 lg:pb-32 lg:pl-14 pr-6">
        <div className="w-full max-w-3xl space-y-6 lg:space-y-8">
          <div className="h-12 w-1/3 rounded-xl bg-white/10 animate-pulse" />
          <div className="h-24 w-5/6 rounded-xl bg-white/10 animate-pulse" />
          <div className="h-16 w-2/3 rounded-lg bg-white/10 animate-pulse" />
          <div className="flex gap-3 pt-2">
            <div className="h-13 w-28 rounded-full bg-white/15 animate-pulse" />
            <div className="h-13 w-40 rounded-full bg-white/10 animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  );
}
