'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, ChevronLeft, ChevronRight, Info, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getPosterUrl } from '@/lib/tmdb';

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

const SLIDE_DURATION = 500;

const VIEWPORT_CONFIG = {
  mobile: { slideWidthPercent: 70, gapPx: 8, maxSlideWidth: 320, showArrows: false },
  tablet: { slideWidthPercent: 48, gapPx: 18, maxSlideWidth: 360, showArrows: true },
  desktop: { slideWidthPercent: 44, gapPx: 24, maxSlideWidth: 380, showArrows: true },
} as const;

type ViewportMode = keyof typeof VIEWPORT_CONFIG;

export function HeroCarousel({ items }: HeroCarouselProps) {
  // Keep the active copy in the middle set so a full neighbor stays visible at each wrap.
  const [currentIndex, setCurrentIndex] = useState(items.length);
  const [autoPlay, setAutoPlay] = useState(true);
  const [paused, setPaused] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [skipTrackTransition, setSkipTrackTransition] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  // Detect viewport mode on resize
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateViewport = (width: number) => {
      setContainerWidth(width);

      if (width < 640) {
        setViewportMode('mobile');
      } else if (width < 850) {
        setViewportMode('tablet');
      } else {
        setViewportMode('desktop');
      }
    };
    const observer = new ResizeObserver(([entry]) => updateViewport(entry.contentRect.width));
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const cfg = VIEWPORT_CONFIG[viewportMode];

  // Symmetric track padding centers the first card; each step advances one card and gap.
  const getTranslateX = useCallback((index: number, extraOffset = 0) => {
    if (containerWidth === 0) return 0;
    const slideWidth = Math.min((containerWidth * cfg.slideWidthPercent) / 100, cfg.maxSlideWidth);
    const totalSlideUnit = slideWidth + cfg.gapPx;
    return -(index * totalSlideUnit) + extraOffset;
  }, [containerWidth, cfg.slideWidthPercent, cfg.gapPx, cfg.maxSlideWidth]);

  const goToPosition = useCallback((position: number) => {
    if (isAnimating || position === currentIndex) return;
    setIsAnimating(true);
    setAutoPlay(false);
    setCurrentIndex(position);
  }, [currentIndex, isAnimating]);

  const goToSlide = useCallback((index: number) => goToPosition(items.length + index), [items.length, goToPosition]);
  const goToNext = useCallback(() => goToPosition(currentIndex + 1), [currentIndex, goToPosition]);
  const goToPrev = useCallback(() => goToPosition(currentIndex - 1), [currentIndex, goToPosition]);

  const finishTrackTransition = useCallback(() => {
    if (currentIndex === items.length - 1) {
      setSkipTrackTransition(true);
      setCurrentIndex(items.length * 2 - 1);
      requestAnimationFrame(() => setSkipTrackTransition(false));
    } else if (currentIndex === items.length * 2) {
      setSkipTrackTransition(true);
      setCurrentIndex(items.length);
      requestAnimationFrame(() => setSkipTrackTransition(false));
    }

    setIsAnimating(false);
    setAutoPlay(true);
  }, [currentIndex, items.length]);

  const handleTrackTransitionEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return;
    finishTrackTransition();
  };

  // Keep autoplay usable if a browser skips transitionend (for example during resize).
  useEffect(() => {
    if (!isAnimating) return;
    const timeout = window.setTimeout(finishTrackTransition, SLIDE_DURATION + 150);
    return () => window.clearTimeout(timeout);
  }, [isAnimating, currentIndex, finishTrackTransition]);

  useEffect(() => {
    if (!autoPlay || paused || items.length <= 1 || isAnimating) return;
    const interval = setInterval(goToNext, 5500);
    return () => clearInterval(interval);
  }, [autoPlay, paused, items.length, isAnimating, goToNext]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') goToPrev();
    if (e.key === 'ArrowRight') goToNext();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
    setIsDragging(true);
    setAutoPlay(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStart === null || !isDragging) return;
    const diff = touchStart - e.touches[0].clientX;
    setDragOffset(diff);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null || !isDragging) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    setIsDragging(false);
    setDragOffset(0);
    setTouchStart(null);
    if (Math.abs(diff) > 45) {
      if (diff > 0) goToNext();
      else goToPrev();
    } else {
      setAutoPlay(true);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setTouchStart(e.clientX);
    setIsDragging(true);
    setAutoPlay(false);
    e.preventDefault();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (touchStart === null || !isDragging) return;
    const diff = touchStart - e.clientX;
    setDragOffset(diff);
  };

  const handleMouseUp = () => {
    if (touchStart === null || !isDragging) return;
    const diff = dragOffset;
    setIsDragging(false);
    setDragOffset(0);
    setTouchStart(null);
    if (Math.abs(diff) > 45) {
      if (diff > 0) goToNext();
      else goToPrev();
    } else {
      setAutoPlay(true);
    }
  };

  const handleMouseLeave = () => {
    if (isDragging) {
      setIsDragging(false);
      setDragOffset(0);
      setTouchStart(null);
      setAutoPlay(true);
    }
  };

  if (!items.length) return null;

  const activeItemIndex = currentIndex % items.length;
  const currentItem = items[activeItemIndex];
  const isSeries = currentItem.media_type === 'tv';

  const baseTranslateX = getTranslateX(currentIndex);
  const dragTranslateX = isDragging ? dragOffset : 0;
  const translateX = baseTranslateX + dragTranslateX;

  const slideWidth = containerWidth > 0
    ? Math.min((containerWidth * cfg.slideWidthPercent) / 100, cfg.maxSlideWidth)
    : 300;
  const slideHeight = slideWidth * 3 / 2;

  return (
    <section
      className="relative w-full overflow-hidden bg-[#08080c] py-8 md:py-12"
      aria-label="Featured Carousel"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Full-bleed container - no max-width constraint */}
      <div
        ref={containerRef}
        className="relative mx-auto w-full max-w-[900px] px-0"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => {
          handleMouseLeave();
          setPaused(false);
        }}
      >
        {/* Viewport with visible overflow for peeking */}
        <div
          className="relative w-full overflow-visible cursor-grab active:cursor-grabbing"
          style={{ perspective: '1400px' }}
        >
          {/* Horizontal track - translate by pixels */}
          <div
            onTransitionEnd={handleTrackTransitionEnd}
            className={cn(
              'flex items-center',
              'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
              (isDragging || skipTrackTransition) && 'transition-none'
            )}
            style={{
              transform: `translate3d(${translateX}px, 0, 0)`,
              transformStyle: 'preserve-3d',
              gap: `${cfg.gapPx}px`,
              paddingLeft: `${Math.max(0, (containerWidth - slideWidth) / 2)}px`,
              paddingRight: `${Math.max(0, (containerWidth - slideWidth) / 2)}px`,
            }}
            role="list"
            aria-label="Featured titles"
          >
            {[...items, ...items, ...items].map((item, position) => {
              const itemIndex = position % items.length;
              const isActive = position === currentIndex;
              const isAdjacent = position === currentIndex - 1 || position === currentIndex + 1;
              const itemTitle = item.title || item.name || 'Featured Title';
              const itemYear = item.release_date?.slice(0, 4) || item.first_air_date?.slice(0, 4) || '';
              const itemIsSeries = item.media_type === 'tv';
              const imageUrl = getPosterUrl(item.poster_path, 'w500');
              const watchHref = `/watch/${item.media_type}/${item.id}?mode=watch`;
              const infoHref = `/watch/${item.media_type}/${item.id}?mode=info`;

              return (
                <div
                  key={`${item.id}-${position}`}
                  role="listitem"
                  className={cn(
                    'flex-shrink-0 relative',
                    'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    'cursor-pointer select-none',
                    isDragging && 'transition-none',
                    isActive
                      ? 'z-30 scale-[1.03] opacity-100 filter-none ring-1 ring-white/25 shadow-[0_28px_72px_rgba(0,0,0,0.65)]'
                      : isAdjacent
                      ? 'z-10 scale-[0.9] opacity-60 brightness-75'
                      : 'z-0 scale-[0.82] opacity-35 brightness-50 pointer-events-none'
                  )}
                  style={{
                    width: `${slideWidth}px`,
                    height: `${slideHeight}px`,
                    transform: isActive ? 'translateZ(36px)' : isAdjacent ? 'translateZ(-24px)' : 'translateZ(-64px)',
                  }}
                  onClick={() => { if (!isDragging && !isActive) goToSlide(itemIndex); }}
                >
                  <article className="relative h-full w-full group">
                    {/* Portrait poster frame stays proportional at every breakpoint. */}
                    <div className="absolute inset-0 rounded-[2rem] overflow-hidden bg-gradient-to-br from-stone-900 via-zinc-900 to-black">
                      <img
                        src={imageUrl}
                        alt={itemTitle}
                        loading={isActive ? 'eager' : 'lazy'}
                        className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      />
                      {/* Stronger dark gradient overlay for text readability on active */}
                      <div className={cn(
                        'absolute inset-0',
                        isActive
                          ? 'bg-gradient-to-t from-[#08080c]/0.95 via-[#08080c]/0.4 to-transparent'
                          : 'bg-gradient-to-t from-[#08080c]/0.8 via-transparent to-transparent'
                      )} />
                      {/* Active ring */}
                      {isActive && (
                        <div className="absolute inset-0 rounded-[2rem] border-2 border-[#e50914]/50 pointer-events-none animate-[nf-pulse-glow_2s_ease-in-out_infinite]" />
                      )}
                      {/* Media type badge + FEATURED badge */}
                      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex items-center gap-2 z-10">
                        <span className="px-2.5 py-1 rounded-md bg-black/65 backdrop-blur-md border border-white/15 text-[10px] font-extrabold tracking-widest uppercase text-white">
                          {itemIsSeries ? 'SERIES' : 'MOVIE'}
                        </span>
                        {isActive && (
                          <span className="px-2.5 py-1 rounded-full bg-[#e50914]/95 text-[10px] font-bold tracking-wide text-white shadow-lg shadow-[#e50914]/30">
                            FEATURED
                          </span>
                        )}
                      </div>
                      {/* Rating badge */}
                      <div className="absolute top-4 right-4 z-10">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[11px] font-bold">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                          {item.vote_average > 0 ? item.vote_average.toFixed(1) : 'New'}
                        </span>
                      </div>
                    </div>

                    {/* Bottom metadata panel - ONLY on active slide */}
                    <div className={cn(
                      'absolute inset-x-0 bottom-0 p-3 sm:p-5 md:p-6',
                      'transition-all duration-300 ease-out',
                      isActive
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 translate-y-4 pointer-events-none'
                    )}>
                      <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] truncate">
                        {itemTitle}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1.5 sm:mt-2.5 text-[10px] sm:text-[11px] md:text-[12px] font-semibold">
                        {itemYear && <span className="text-zinc-300 whitespace-nowrap">{itemYear}</span>}
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30 whitespace-nowrap">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                          {item.vote_average > 0 ? item.vote_average.toFixed(1) : 'New'}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white/10 text-zinc-200 border border-white/10 whitespace-nowrap">
                          4K ULTRA HD
                        </span>
                        <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-white/10 text-zinc-300 border border-white/10 whitespace-nowrap">
                          {isSeries ? '5.1 AUDIO' : 'DOLBY ATMOS'}
                        </span>
                      </div>
                      <div className="mt-2.5 sm:mt-5 flex items-center gap-2 sm:gap-3 flex-nowrap">
                        <button
                          onClick={(e) => { e.stopPropagation(); router.push(watchHref); }}
                          className="flex-shrink-0 px-3 sm:px-6 md:px-8 py-2.5 sm:py-3 rounded-xl bg-[#e50914] hover:bg-[#ff1f2d] text-white text-xs sm:text-sm md:text-base font-bold flex items-center justify-center gap-1.5 sm:gap-2 shadow-lg shadow-[#e50914]/30 transition-all active:scale-95 whitespace-nowrap"
                          aria-label={`Play ${itemTitle}`}
                        >
                          <Play className="h-4 w-4 md:h-5 md:w-5 fill-current" aria-hidden="true" />
                          <span>Play Now</span>
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); router.push(infoHref); }}
                          className="flex-shrink-0 px-3 sm:px-5 md:px-6 py-2.5 sm:py-3 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs sm:text-sm md:text-base font-semibold border border-white/15 flex items-center justify-center gap-1.5 transition-all active:scale-95 whitespace-nowrap"
                          aria-label={`More info about ${itemTitle}`}
                        >
                          <Info className="h-4 w-4 md:h-5 md:w-5" aria-hidden="true" />
                          <span>More Details</span>
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation arrows - desktop/tablet only */}
        {cfg.showArrows && (
          <div className="absolute inset-y-0 left-0 right-0 z-30 pointer-events-none flex items-center justify-between px-2 md:px-4">
            <button
              onClick={goToPrev}
              className="nf-focus pointer-events-auto flex h-11 w-11 md:h-12 md:w-12 items-center justify-center bg-black/65 hover:bg-[#e50914] text-white border border-white/15 backdrop-blur-md rounded-full transition-all shadow-xl hover:scale-105 active:scale-95"
              aria-label="Previous"
            >
              <ChevronLeft className="h-6 w-6 md:h-7 md:w-7" aria-hidden="true" />
            </button>
            <button
              onClick={goToNext}
              className="nf-focus pointer-events-auto flex h-11 w-11 md:h-12 md:w-12 items-center justify-center bg-black/65 hover:bg-[#e50914] text-white border border-white/15 backdrop-blur-md rounded-full transition-all shadow-xl hover:scale-105 active:scale-95"
              aria-label="Next"
            >
              <ChevronRight className="h-6 w-6 md:h-7 md:w-7" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Mobile indicator dots */}
      <div className="lg:hidden absolute bottom-2 left-0 right-0 flex items-center justify-center gap-1.5 z-20">
        {items.map((_, i) => (
          <button
            key={i}
            onClick={() => goToSlide(i)}
            className={cn(
              'h-2 rounded-full transition-all duration-300',
              i === activeItemIndex ? 'w-7 bg-[#e50914]' : 'w-2 bg-white/25 hover:bg-white/50'
            )}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === activeItemIndex ? 'true' : 'false'}
          />
        ))}
      </div>
    </section>
  );
}

export function HeroCarouselSkeleton() {
  return (
    <section className="relative w-full overflow-hidden bg-[#08080c] py-8 md:py-12" aria-label="Featured carousel loading">
      <div className="mx-auto w-full max-w-[900px]">
        <div className="mx-auto aspect-[2/3] w-[70%] max-w-[320px] rounded-[2rem] bg-white/5 animate-shimmer sm:w-[48%] sm:max-w-[360px] lg:w-[44%] lg:max-w-[380px]" />
      </div>
    </section>
  );
}
