'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import { Play, ChevronLeft, ChevronRight, Info, Star, Film, Tv } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getBackdropUrl, getPosterUrl } from '@/lib/tmdb';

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

const SLIDE_DURATION = 480;

const VIEWPORT_CONFIG = {
  mobile: {
    slideWidthPercent: 80,
    gapPx: 12,
    maxSlideWidth: 340,
    heightRatio: 5 / 4, // 4:5 portrait
    useBackdrop: false,
    showArrows: false,
  },
  tablet: {
    slideWidthPercent: 74,
    gapPx: 16,
    maxSlideWidth: 640,
    heightRatio: 9 / 16, // 16:9 widescreen
    useBackdrop: true,
    showArrows: true,
  },
  desktop: {
    slideWidthPercent: 62,
    gapPx: 24,
    maxSlideWidth: 900,
    heightRatio: 9 / 16, // 16:9 widescreen
    useBackdrop: true,
    showArrows: true,
  },
} as const;

type ViewportMode = keyof typeof VIEWPORT_CONFIG;

export function HeroCarousel({ items }: HeroCarouselProps) {
  // Keep the active copy in the middle set so neighbors stay visible at each wrap.
  const [currentIndex, setCurrentIndex] = useState(items.length);
  const [autoPlay, setAutoPlay] = useState(true);
  const [paused, setPaused] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [skipTrackTransition, setSkipTrackTransition] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const applyWidth = useCallback((width: number) => {
    setContainerWidth(width);
    if (width < 640) {
      setViewportMode('mobile');
    } else if (width < 1024) {
      setViewportMode('tablet');
    } else {
      setViewportMode('desktop');
    }
  }, []);

  // Measure before first paint to prevent the initial slide jump/lag.
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    applyWidth(container.getBoundingClientRect().width);
    const raf = requestAnimationFrame(() => setSkipTrackTransition(false));
    return () => cancelAnimationFrame(raf);
  }, [applyWidth]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      applyWidth(entry.contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [applyWidth]);

  const cfg = VIEWPORT_CONFIG[viewportMode];
  const hasMeasured = containerWidth > 0;

  const getTranslateX = useCallback(
    (index: number, extraOffset = 0) => {
      if (containerWidth === 0) return 0;
      const slideWidth = Math.min((containerWidth * cfg.slideWidthPercent) / 100, cfg.maxSlideWidth);
      return -(index * (slideWidth + cfg.gapPx)) + extraOffset;
    },
    [containerWidth, cfg.slideWidthPercent, cfg.gapPx, cfg.maxSlideWidth]
  );

  const goToPosition = useCallback(
    (position: number) => {
      if (isAnimating || position === currentIndex) return;
      setIsAnimating(true);
      setAutoPlay(false);
      setCurrentIndex(position);
    },
    [currentIndex, isAnimating]
  );

  const goToSlide = useCallback((index: number) => goToPosition(items.length + index), [items.length, goToPosition]);
  const goToNext = useCallback(() => goToPosition(currentIndex + 1), [currentIndex, goToPosition]);
  const goToPrev = useCallback(() => goToPosition(currentIndex - 1), [currentIndex, goToPosition]);

  const finishTrackTransition = useCallback(() => {
    if (items.length === 0) return;

    if (currentIndex < items.length) {
      setSkipTrackTransition(true);
      setCurrentIndex(items.length * 2 + currentIndex);
      requestAnimationFrame(() => setSkipTrackTransition(false));
    } else if (currentIndex >= items.length * 2) {
      setSkipTrackTransition(true);
      setCurrentIndex(items.length + (currentIndex - items.length * 2));
      requestAnimationFrame(() => setSkipTrackTransition(false));
    }

    setIsAnimating(false);
    setAutoPlay(true);
  }, [currentIndex, items.length]);

  const handleTrackTransitionEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return;
    finishTrackTransition();
  };

  useEffect(() => {
    if (!isAnimating) return;
    const timeout = window.setTimeout(finishTrackTransition, SLIDE_DURATION + 120);
    return () => window.clearTimeout(timeout);
  }, [isAnimating, currentIndex, finishTrackTransition]);

  useEffect(() => {
    if (!autoPlay || paused || items.length <= 1 || isAnimating || !hasMeasured) return;
    const interval = setInterval(goToNext, 6000);
    return () => clearInterval(interval);
  }, [autoPlay, paused, items.length, isAnimating, hasMeasured, goToNext]);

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
    setDragOffset(e.touches[0].clientX - touchStart);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null || !isDragging) return;
    const diff = e.changedTouches[0].clientX - touchStart;
    setIsDragging(false);
    setDragOffset(0);
    setTouchStart(null);
    if (Math.abs(diff) > 45) {
      if (diff < 0) goToNext();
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
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (touchStart === null || !isDragging) return;
    setDragOffset(e.clientX - touchStart);
  };

  const handleMouseUp = () => {
    if (touchStart === null || !isDragging) return;
    const diff = dragOffset;
    setIsDragging(false);
    setDragOffset(0);
    setTouchStart(null);
    if (Math.abs(diff) > 45) {
      if (diff < 0) goToNext();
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
  const baseTranslateX = getTranslateX(currentIndex);
  const translateX = baseTranslateX + (isDragging ? dragOffset : 0);

  const slideWidth = hasMeasured
    ? Math.min((containerWidth * cfg.slideWidthPercent) / 100, cfg.maxSlideWidth)
    : 320;
  const slideHeight = Math.round(slideWidth * cfg.heightRatio);
  const sidePadding = Math.max(0, (containerWidth - slideWidth) / 2);

  return (
    <section
      className="relative w-full overflow-hidden pb-6 pt-3 md:pb-10 md:pt-5"
      aria-label="Featured Carousel"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Zero-cost CSS ambient glow (replaces heavy GPU blur-3xl image) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[360px]"
        style={{
          background:
            'radial-gradient(ellipse 65% 60% at 50% 0%, rgba(229,9,20,0.12) 0%, rgba(30,22,55,0.12) 45%, transparent 80%)',
        }}
      />

      {/* Centered Peek-a-Boo Container */}
      <div
        ref={containerRef}
        className="relative z-10 mx-auto w-full max-w-[1440px] touch-pan-y"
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
        <div
          className={cn(
            'relative w-full overflow-visible cursor-grab active:cursor-grabbing transition-opacity duration-200',
            hasMeasured ? 'opacity-100' : 'opacity-0'
          )}
        >
          <div
            onTransitionEnd={handleTrackTransitionEnd}
            className={cn(
              'flex items-center',
              'transition-transform duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
              (isDragging || skipTrackTransition || !hasMeasured) && 'transition-none'
            )}
            style={{
              transform: `translate3d(${translateX}px, 0, 0)`,
              gap: `${cfg.gapPx}px`,
              paddingLeft: `${sidePadding}px`,
              paddingRight: `${sidePadding}px`,
            }}
            role="list"
            aria-label="Featured titles"
          >
            {[...items, ...items, ...items].map((item, position) => {
              const distance = Math.abs(position - currentIndex);
              const isNear = distance <= 2;
              const isActive = position === currentIndex;
              const itemIndex = position % items.length;
              const itemTitle = item.title || item.name || 'Featured Title';
              const itemYear = item.release_date?.slice(0, 4) || item.first_air_date?.slice(0, 4) || '';
              const itemIsSeries = item.media_type === 'tv';
              const watchHref = `/watch/${item.media_type}/${item.id}?mode=watch`;
              const infoHref = `/watch/${item.media_type}/${item.id}?mode=info`;

              // Only build/load image URLs for slides within 2 slots of center.
              const posterUrl = isNear ? getPosterUrl(item.poster_path, 'w500') : '';
              const backdropUrl =
                isNear && item.backdrop_path
                  ? getBackdropUrl(item.backdrop_path, viewportMode === 'tablet' ? 'w780' : 'w1280')
                  : null;

              return (
                <div
                  key={`${item.id}-${position}`}
                  role="listitem"
                  className={cn(
                    'relative shrink-0 select-none transition-[transform,opacity] duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
                    (isDragging || !hasMeasured) && 'transition-none',
                    isActive
                      ? 'z-30 scale-100 opacity-100'
                      : 'z-10 scale-[0.94] opacity-45 hover:opacity-75 cursor-pointer'
                  )}
                  style={{
                    width: `${slideWidth}px`,
                    height: `${slideHeight}px`,
                  }}
                  onClick={() => {
                    if (isDragging || Math.abs(dragOffset) > 6) return;
                    if (isActive) {
                      router.push(watchHref);
                    } else {
                      goToSlide(itemIndex);
                    }
                  }}
                >
                  <article
                    className={cn(
                      'group relative h-full w-full overflow-hidden rounded-2xl bg-[#10111a] border',
                      isActive
                        ? 'border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.8)]'
                        : 'border-white/[0.06] shadow-lg'
                    )}
                  >
                    {isNear && (
                      <picture className="block h-full w-full">
                        {backdropUrl && (
                          <source media="(min-width: 640px)" srcSet={backdropUrl} />
                        )}
                        <img
                          src={posterUrl}
                          alt={itemTitle}
                          loading={distance <= 1 ? 'eager' : 'lazy'}
                          decoding="async"
                          fetchPriority={isActive ? 'high' : 'low'}
                          draggable={false}
                          className={cn(
                            'h-full w-full object-cover',
                            cfg.useBackdrop ? 'object-center' : 'object-top'
                          )}
                        />
                      </picture>
                    )}

                    {/* Scrim */}
                    <div
                      className={cn(
                        'pointer-events-none absolute inset-0',
                        isActive
                          ? 'bg-gradient-to-t from-[#06060a] via-[#06060a]/55 to-transparent'
                          : 'bg-[#06060a]/40'
                      )}
                    />
                    {isActive && cfg.useBackdrop && (
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06060a]/85 via-[#06060a]/30 to-transparent" />
                    )}

                    {/* Render heavy overlay controls ONLY on the active slide */}
                    {isActive && (
                      <>
                        <div className="absolute left-4 top-4 z-20 flex items-center gap-2 md:left-7 md:top-6">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#e50914]" />
                            Trending #{activeItemIndex + 1}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-200 backdrop-blur-sm">
                            {itemIsSeries ? <Tv className="h-3 w-3" /> : <Film className="h-3 w-3" />}
                            {itemIsSeries ? 'Series' : 'Movie'}
                          </span>
                        </div>

                        <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-6 md:p-8">
                          <div className="max-w-xl space-y-2 sm:space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-200">
                              {itemYear && <span>{itemYear}</span>}
                              {itemYear && item.vote_average > 0 && (
                                <span className="h-1 w-1 rounded-full bg-white/40" aria-hidden="true" />
                              )}
                              {item.vote_average > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/25 bg-amber-500/20 px-2 py-0.5 text-amber-300">
                                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                                  {item.vote_average.toFixed(1)}
                                </span>
                              )}
                              <span className="rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/90">
                                HD
                              </span>
                            </div>

                            <h2 className="line-clamp-2 text-xl font-black tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] sm:text-3xl md:text-4xl">
                              {itemTitle}
                            </h2>

                            {item.overview && (
                              <p className="hidden sm:line-clamp-2 text-xs leading-relaxed text-slate-300/95 md:text-sm">
                                {item.overview}
                              </p>
                            )}

                            <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:pt-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(watchHref);
                                }}
                                className="nf-focus inline-flex items-center justify-center gap-2 rounded-full bg-[#e50914] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_20px_rgba(229,9,20,0.4)] transition-transform hover:scale-[1.03] hover:bg-[#ff1f2d] active:scale-95 sm:px-6 sm:py-3 sm:text-sm cursor-pointer"
                                aria-label={`Play ${itemTitle}`}
                              >
                                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                                <span>Watch Now</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(infoHref);
                                }}
                                className="nf-focus inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-black/60 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/45 hover:bg-white/15 active:scale-95 sm:px-5 sm:py-3 sm:text-sm cursor-pointer"
                                aria-label={`More details about ${itemTitle}`}
                              >
                                <Info className="h-4 w-4" aria-hidden="true" />
                                <span>Details</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </article>
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation arrows — tablet & desktop */}
        {cfg.showArrows && items.length > 1 && (
          <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-30 flex items-center justify-between px-3 md:px-6">
            <button
              type="button"
              onClick={goToPrev}
              className="nf-focus pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white shadow-xl backdrop-blur-sm transition-transform hover:scale-105 hover:border-white/30 hover:bg-[#e50914] active:scale-95 md:h-12 md:w-12 cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goToNext}
              className="nf-focus pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white shadow-xl backdrop-blur-sm transition-transform hover:scale-105 hover:border-white/30 hover:bg-[#e50914] active:scale-95 md:h-12 md:w-12 cursor-pointer"
              aria-label="Next slide"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Indicator pills */}
      {items.length > 1 && (
        <div className="relative z-20 mt-4 flex items-center justify-center gap-1.5" role="tablist" aria-label="Slide indicators">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goToSlide(i)}
              className={cn(
                'h-1.5 rounded-full transition-[width,background-color] duration-300 cursor-pointer',
                i === activeItemIndex ? 'w-7 bg-[#e50914]' : 'w-2 bg-white/25 hover:bg-white/50'
              )}
              aria-label={`Go to slide ${i + 1}`}
              aria-selected={i === activeItemIndex}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function HeroCarouselSkeleton() {
  return (
    <section className="relative w-full overflow-hidden pb-6 pt-3 md:pb-10 md:pt-5" aria-label="Featured carousel loading">
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="mx-auto aspect-[4/5] w-[80%] max-w-[340px] rounded-2xl bg-white/5 animate-shimmer sm:aspect-video sm:w-[74%] sm:max-w-[640px] lg:w-[62%] lg:max-w-[900px]" />
      </div>
    </section>
  );
}
