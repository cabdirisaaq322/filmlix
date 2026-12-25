'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import { Play, Plus, Check, Info, ChevronLeft, ChevronRight, Star, Calendar, Film, Tv } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getBackdropUrl, getPosterUrl, MOVIE_GENRES, TV_GENRES } from '@/lib/tmdb';
import { isFavorite, toggleFavorite } from '@/lib/favorites';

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

const GENRE_NAME_MAP = new Map<number, string>(
  [...MOVIE_GENRES, ...TV_GENRES].map((g) => [g.id, g.name])
);

export function HeroCarousel({ items }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const router = useRouter();

  const currentItem = items[activeIndex];

  useEffect(() => {
    if (!currentItem) return;
    setIsFav(isFavorite(currentItem.media_type, currentItem.id));
  }, [currentItem]);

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

  if (!items.length || !currentItem) return null;

  const itemTitle = currentItem.title || currentItem.name || 'Featured Title';
  const itemYear = currentItem.release_date?.slice(0, 4) || currentItem.first_air_date?.slice(0, 4) || '';
  const isSeries = currentItem.media_type === 'tv';
  const primaryGenre =
    currentItem.genre_ids?.map((id) => GENRE_NAME_MAP.get(id)).find(Boolean) ||
    (isSeries ? 'Series' : 'Movie');

  const backdropUrl = currentItem.backdrop_path
    ? getBackdropUrl(currentItem.backdrop_path, 'w1280')
    : getPosterUrl(currentItem.poster_path, 'w780');
  const mobileUrl = getPosterUrl(currentItem.poster_path, 'w780') || backdropUrl;
  const watchHref = `/watch/${currentItem.media_type}/${currentItem.id}?mode=watch`;
  const infoHref = `/watch/${currentItem.media_type}/${currentItem.id}?mode=info`;

  const handleToggleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFav(
      toggleFavorite({
        type: currentItem.media_type,
        id: currentItem.id,
        title: itemTitle,
        poster_path: currentItem.poster_path,
      })
    );
  };

  return (
    <section
      className="relative z-0 h-[85vh] min-h-[540px] max-h-[840px] w-full select-none group"
      aria-label="Featured Billboard"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') goToPrev();
        if (e.key === 'ArrowRight') goToNext();
      }}
      tabIndex={0}
    >
      {/* Full-bleed Backdrop bleeding 20vh below with smooth CSS mask fade (matches cinejoy.pk) */}
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 z-0 overflow-hidden"
        style={{
          height: 'calc(100% + 20vh)',
          maskImage: 'linear-gradient(to bottom, black 40%, transparent 98%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 40%, transparent 98%)',
        }}
      >
        <picture className="block h-full w-full">
          {backdropUrl && <source media="(min-width: 640px)" srcSet={backdropUrl} />}
          <img
            key={currentItem.id}
            src={mobileUrl}
            alt={itemTitle}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="h-full w-full object-cover object-top"
          />
        </picture>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/25" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent" />
      </div>

      {/* Editorial Content Stack — centered on mobile, bottom-left on desktop */}
      <div className="absolute inset-0 z-20 flex items-end pb-20 px-6 lg:pb-24 lg:pl-16">
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 text-center lg:mx-0 lg:items-start lg:gap-5 lg:text-left">
          {/* Title */}
          <h2 className="line-clamp-2 text-3xl font-black tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            {itemTitle}
          </h2>

          {/* Meta line: ★ Rating • 📅 Year • Genre */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 text-sm font-medium text-white drop-shadow-md lg:justify-start lg:gap-3 lg:text-base">
            {currentItem.vote_average > 0 && (
              <>
                <div className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-white text-white lg:h-[18px] lg:w-[18px]" aria-hidden="true" />
                  <span className="font-semibold text-white">{currentItem.vote_average.toFixed(1)}</span>
                </div>
                <span className="select-none text-[8px] text-white/50 lg:text-[10px]" aria-hidden="true">•</span>
              </>
            )}

            {itemYear && (
              <>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-white lg:h-4 lg:w-4" aria-hidden="true" />
                  <span className="text-white">{itemYear}</span>
                </div>
                <span className="select-none text-[8px] text-white/50 lg:text-[10px]" aria-hidden="true">•</span>
              </>
            )}

            <div className="flex items-center gap-1.5">
              {isSeries ? (
                <Tv className="h-3.5 w-3.5 text-white lg:h-4 lg:w-4" aria-hidden="true" />
              ) : (
                <Film className="h-3.5 w-3.5 text-white lg:h-4 lg:w-4" aria-hidden="true" />
              )}
              <span className="text-white">{primaryGenre}</span>
            </div>
          </div>

          {/* "#X on FilmFlix today" Insight Badge (matches cinejoy.pk) */}
          <div className="-mt-1 flex items-center gap-2.5 lg:-mt-1.5">
            <span
              aria-hidden="true"
              className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[5px] bg-white text-[11px] font-black text-black shadow lg:h-6 lg:w-6"
            >
              F
            </span>
            <p className="text-[15px] font-medium leading-snug text-white/80 lg:text-[17px]">
              <span className="font-semibold text-white">#{activeIndex + 1}</span> on FilmFlix today
            </p>
          </div>

          {/* Synopsis (desktop) */}
          {currentItem.overview && (
            <p className="hidden max-w-xl text-center text-base font-medium leading-relaxed text-white/95 drop-shadow-md line-clamp-3 lg:block lg:text-left lg:text-lg">
              {currentItem.overview}
            </p>
          )}

          {/* Action Row: Solid White Play Pill + Split Glass [ + | ⓘ ] Pill */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => router.push(watchHref)}
              className="nf-focus inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-white px-7 text-[15px] font-bold text-black shadow-[0_8px_28px_rgba(255,255,255,0.2)] transition-transform duration-200 hover:scale-[1.03] hover:bg-white/90 active:scale-95 cursor-pointer"
              aria-label={`Play ${itemTitle}`}
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Play</span>
            </button>

            <div className="inline-flex h-12 items-center rounded-full border border-white/20 bg-white/15 backdrop-blur-md shadow-lg">
              <button
                type="button"
                onClick={handleToggleFav}
                aria-label={isFav ? `Remove ${itemTitle} from My List` : `Add ${itemTitle} to My List`}
                className="nf-focus flex h-full items-center justify-center rounded-l-full px-4 text-white transition-colors hover:bg-white/10 cursor-pointer"
              >
                {isFav ? <Check className="h-5 w-5 text-emerald-300" aria-hidden="true" /> : <Plus className="h-5 w-5" aria-hidden="true" />}
              </button>
              <span className="h-5 w-px bg-white/20" aria-hidden="true" />
              <button
                type="button"
                onClick={() => router.push(infoHref)}
                aria-label={`More info about ${itemTitle}`}
                className="nf-focus flex h-full items-center justify-center rounded-r-full px-4 text-white transition-colors hover:bg-white/10 cursor-pointer"
              >
                <Info className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle hover chevrons */}
      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Previous title"
            className="hidden lg:flex absolute left-4 top-1/2 -translate-y-1/2 z-30 h-12 w-12 items-center justify-center rounded-full bg-black/35 text-white/80 backdrop-blur-md opacity-0 transition-all duration-300 hover:bg-black/65 hover:text-white group-hover:opacity-100 cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label="Next title"
            className="hidden lg:flex absolute right-4 top-1/2 -translate-y-1/2 z-30 h-12 w-12 items-center justify-center rounded-full bg-black/35 text-white/80 backdrop-blur-md opacity-0 transition-all duration-300 hover:bg-black/65 hover:text-white group-hover:opacity-100 cursor-pointer"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </>
      )}

      {/* Slide Dots */}
      {items.length > 1 && (
        <div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 lg:left-auto lg:translate-x-0 lg:bottom-24 lg:right-16"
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
    <section
      className="relative z-0 h-[85vh] min-h-[540px] max-h-[840px] w-full bg-[#050505]"
      aria-label="Featured billboard loading"
    >
      <div className="absolute inset-0 bg-[#1a1a1a] animate-pulse" />
      <div className="absolute inset-0 flex items-end pb-20 px-6 lg:pb-24 lg:pl-16">
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 lg:mx-0 lg:items-start lg:gap-5">
          <div className="h-14 w-3/5 rounded-xl bg-white/10 animate-pulse" />
          <div className="h-5 w-2/5 rounded-lg bg-white/10 animate-pulse" />
          <div className="h-6 w-48 rounded-lg bg-white/10 animate-pulse" />
          <div className="hidden h-16 w-4/5 rounded-xl bg-white/10 animate-pulse lg:block" />
          <div className="flex gap-3">
            <div className="h-12 w-28 rounded-full bg-white/15 animate-pulse" />
            <div className="h-12 w-24 rounded-full bg-white/10 animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  );
}
