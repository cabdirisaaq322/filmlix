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
  mobile: { slideWidthPercent: 72, gapPx: 10, maxSlideWidth: 320, showArrows: false },
  tablet: { slideWidthPercent: 44, gapPx: 16, maxSlideWidth: 340, showArrows: true },
  desktop: { slideWidthPercent: 34, gapPx: 20, maxSlideWidth: 360, showArrows: true },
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
    if (e.touches.length !== 1) return;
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

  const handleTouchCancel = () => {
    setIsDragging(false);
    setDragOffset(0);
    setTouchStart(null);
    setAutoPlay(true);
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
      const slideHeight = Math.round(slideWidth * 5 / 4);

  return (
    <section
      className="relative w-full overflow-hidden py-5 md:py-8"
      aria-label="Featured Carousel"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Full-bleed container */}
      <div
        ref={containerRef}
        className="relative mx-auto w-full max-w-[1100px] touch-pan-y px-0"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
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
                      ? 'z-30 opacity-100 filter-none ring-1 ring-white/25 shadow-[0_28px_72px_rgba(0,0,0,0.65)]'
                      : 'z-10 opacity-100 filter-none'
                  )}
                  style={{
                    width: `${slideWidth}px`,
                    height: `${slideHeight}px`,
                    transform: 'translateZ(40px)',
                  }}
                  onClick={(e) => {
                    if (isDragging) return;
                    if (isActive) {
                      router.push(watchHref);
                    } else {
                      goToSlide(itemIndex);
                    }
                  }}
                >
                    <article className="relative h-full w-full">
                      {/* Clean poster - no gradients, no overlays, subtle rounded corners */}
                      <div className="absolute inset-0 rounded-[1rem] overflow-hidden bg-[#1a1a2e]">
                        <img
                          src={imageUrl}
                          alt={itemTitle}
                          loading={isActive ? 'eager' : 'lazy'}
                          className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                          style={{ transform: 'scale(1.02)' }}
                        />
                        {/* Readability gradient scrim */}
                        <div
                          className={cn(
                            'pointer-events-none absolute inset-0 transition-opacity duration-300',
                            isActive
                              ? 'bg-gradient-to-t from-black/95 via-black/45 to-transparent opacity-100'
                              : 'bg-black/25 opacity-100'
                          )}
                        />
                        {/* Active ring only */}
                         {isActive && (
                           <div className="absolute inset-0 rounded-[1rem] border-2 border-[#e50914]/50 pointer-events-none animate-[nf-pulse-glow_2s_ease-in-out_infinite]" />
                         )}
                      </div>

                    {/* Bottom metadata panel - ONLY on active slide */}
                    <div className={cn(
                      'absolute inset-x-0 bottom-0 p-2 sm:p-3 md:p-4',
                      'transition-all duration-300 ease-out',
                      isActive
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 translate-y-4 pointer-events-none'
                    )}>
                      <div className="flex flex-col items-start gap-1 sm:gap-1.5 max-w-[90%]">
                        <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-black tracking-tight text-white leading-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] truncate">
                          {itemTitle}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1 text-[9px] sm:text-[10px] md:text-[11px] font-semibold">
                          {itemYear && <span className="text-zinc-300 whitespace-nowrap">{itemYear}</span>}
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30 whitespace-nowrap">
                            <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                            {item.vote_average > 0 ? item.vote_average.toFixed(1) : 'New'}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-zinc-200 border border-white/10 whitespace-nowrap">
                            4K ULTRA HD
                          </span>
                          <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded-md bg-white/10 text-zinc-300 border border-white/10 whitespace-nowrap">
                            {isSeries ? '5.1 AUDIO' : 'DOLBY ATMOS'}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 sm:mt-3 flex items-center gap-1.5 sm:gap-2 flex-nowrap">
                        <button
                          onClick={(e) => { e.stopPropagation(); router.push(watchHref); }}
                          className="flex-shrink-0 px-2.5 sm:px-4 md:px-5 py-2 sm:py-2.5 rounded-lg bg-[#e50914] hover:bg-[#ff1f2d] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1 shadow-lg shadow-[#e50914]/30 transition-all active:scale-95 whitespace-nowrap"
                          aria-label={`Play ${itemTitle}`}
                        >
                          <Play className="h-3.5 w-3.5 md:h-4 md:w-4 fill-current" aria-hidden="true" />
                          <span>Play Now</span>
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); router.push(infoHref); }}
                          className="flex-shrink-0 px-2.5 sm:px-4 md:px-5 py-2 sm:py-2.5 rounded-lg bg-black/65 hover:bg-black/85 backdrop-blur-md text-white text-xs sm:text-sm font-semibold border border-white/25 flex items-center justify-center gap-1 transition-all active:scale-95 whitespace-nowrap"
                          aria-label={`More info about ${itemTitle}`}
                        >
                          <Info className="h-3.5 w-3.5 md:h-4 md:w-4" aria-hidden="true" />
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
    <section className="relative w-full overflow-hidden py-5 md:py-8" aria-label="Featured carousel loading">
      <div className="mx-auto w-full max-w-[800px]">
        <div className="mx-auto aspect-[4/5] w-[70%] max-w-[320px] bg-white/5 animate-shimmer sm:w-[46%] sm:max-w-[340px] lg:w-[38%] lg:max-w-[340px]" />
      </div>
    </section>
  );
}
