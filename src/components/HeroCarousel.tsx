'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect, useCallback, useRef } from 'react';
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

const SLIDE_DURATION = 520;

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
  // Keep the active copy in the middle set so full neighbors stay visible at each wrap.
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

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateViewport = (width: number) => {
      setContainerWidth(width);
      if (width < 640) {
        setViewportMode('mobile');
      } else if (width < 1024) {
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

  const getTranslateX = useCallback(
    (index: number, extraOffset = 0) => {
      if (containerWidth === 0) return 0;
      const slideWidth = Math.min((containerWidth * cfg.slideWidthPercent) / 100, cfg.maxSlideWidth);
      const totalSlideUnit = slideWidth + cfg.gapPx;
      return -(index * totalSlideUnit) + extraOffset;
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
    const timeout = window.setTimeout(finishTrackTransition, SLIDE_DURATION + 150);
    return () => window.clearTimeout(timeout);
  }, [isAnimating, currentIndex, finishTrackTransition]);

  useEffect(() => {
    if (!autoPlay || paused || items.length <= 1 || isAnimating) return;
    const interval = setInterval(goToNext, 6000);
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
    const diff = e.touches[0].clientX - touchStart;
    setDragOffset(diff);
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
  const currentItem = items[activeItemIndex];
  const ambientBackdrop = cfg.useBackdrop
    ? currentItem.backdrop_path
      ? getBackdropUrl(currentItem.backdrop_path, 'w1280')
      : getPosterUrl(currentItem.poster_path, 'w500')
    : null;

  const baseTranslateX = getTranslateX(currentIndex);
  const dragTranslateX = isDragging ? dragOffset : 0;
  const translateX = baseTranslateX + dragTranslateX;

  const slideWidth =
    containerWidth > 0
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
      {/* Ambient cinematic glow behind the active slide */}
      {containerWidth >= 640 && ambientBackdrop && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden opacity-35 blur-3xl transition-all duration-700"
        >
          <img
            src={ambientBackdrop}
            alt=""
            className="h-full w-full scale-110 object-cover object-center"
            loading="lazy"
            fetchPriority="low"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#08080c]/60 to-[#08080c]" />
        </div>
      )}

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
        <div className="relative w-full overflow-visible cursor-grab active:cursor-grabbing">
          <div
            onTransitionEnd={handleTrackTransitionEnd}
            className={cn(
              'flex items-center',
              'transition-transform duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
              (isDragging || skipTrackTransition) && 'transition-none'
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
              const itemIndex = position % items.length;
              const isActive = position === currentIndex;
              const itemTitle = item.title || item.name || 'Featured Title';
              const itemYear = item.release_date?.slice(0, 4) || item.first_air_date?.slice(0, 4) || '';
              const itemIsSeries = item.media_type === 'tv';
              const posterUrl = getPosterUrl(item.poster_path, 'w500');
              const backdropUrl = item.backdrop_path
                ? getBackdropUrl(item.backdrop_path, 'w1280')
                : null;
              const watchHref = `/watch/${item.media_type}/${item.id}?mode=watch`;
              const infoHref = `/watch/${item.media_type}/${item.id}?mode=info`;

              return (
                <div
                  key={`${item.id}-${position}`}
                  role="listitem"
                  className={cn(
                    'relative shrink-0 select-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    isDragging && 'transition-none',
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
                      'group relative h-full w-full overflow-hidden rounded-2xl bg-[#12131d] border transition-all duration-500',
                      isActive
                        ? 'border-white/20 shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(229,9,20,0.16)]'
                        : 'border-white/[0.06] shadow-xl'
                    )}
                  >
                    <picture className="block h-full w-full">
                      {backdropUrl && (
                        <source media="(min-width: 640px)" srcSet={backdropUrl} />
                      )}
                      <img
                        src={posterUrl}
                        alt={itemTitle}
                        loading={isActive ? 'eager' : 'lazy'}
                        fetchPriority={isActive ? 'high' : 'auto'}
                        draggable={false}
                        className={cn(
                          'h-full w-full object-cover transition-transform duration-700',
                          cfg.useBackdrop ? 'object-center' : 'object-top',
                          isActive && 'group-hover:scale-[1.03]'
                        )}
                      />
                    </picture>

                    {/* Multi-layered cinematic scrim for crisp text contrast */}
                    <div
                      className={cn(
                        'pointer-events-none absolute inset-0 transition-opacity duration-500',
                        isActive
                          ? 'bg-gradient-to-t from-[#08080c] via-[#08080c]/55 to-transparent opacity-100'
                          : 'bg-[#08080c]/45 opacity-100'
                      )}
                    />
                    {isActive && cfg.useBackdrop && (
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08080c]/90 via-[#08080c]/35 to-transparent" />
                    )}

                    {/* Top-left rank / type pill on active slide */}
                    <div
                      className={cn(
                        'absolute left-4 top-4 z-20 flex items-center gap-2 transition-all duration-300 md:left-7 md:top-6',
                        isActive ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
                      )}
                    >
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#e50914] shadow-[0_0_8px_#e50914]" />
                        Trending #{activeItemIndex + 1}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-200 backdrop-blur-md">
                        {itemIsSeries ? <Tv className="h-3 w-3" /> : <Film className="h-3 w-3" />}
                        {itemIsSeries ? 'Series' : 'Movie'}
                      </span>
                    </div>

                    {/* Bottom content overlay — active slide only */}
                    <div
                      className={cn(
                        'absolute inset-x-0 bottom-0 z-20 p-4 sm:p-6 md:p-8 transition-all duration-300 ease-out',
                        isActive
                          ? 'opacity-100 translate-y-0 pointer-events-auto'
                          : 'opacity-0 translate-y-4 pointer-events-none'
                      )}
                    >
                      <div className="max-w-xl space-y-2 sm:space-y-2.5">
                        {/* Meta row */}
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-200">
                          {itemYear && <span>{itemYear}</span>}
                          {itemYear && item.vote_average > 0 && (
                            <span className="h-1 w-1 rounded-full bg-white/40" aria-hidden="true" />
                          )}
                          {item.vote_average > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-0.5 text-amber-300 border border-amber-400/25">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                              {item.vote_average.toFixed(1)}
                            </span>
                          )}
                          <span className="rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/90">
                            HD
                          </span>
                        </div>

                        {/* Title */}
                        <h2 className="line-clamp-2 text-xl font-black tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] sm:text-3xl md:text-4xl">
                          {itemTitle}
                        </h2>

                        {/* Synopsis on tablet/desktop */}
                        {item.overview && (
                          <p className="hidden sm:line-clamp-2 text-xs leading-relaxed text-slate-300/95 md:text-sm">
                            {item.overview}
                          </p>
                        )}

                        {/* CTAs */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:pt-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(watchHref);
                            }}
                            className="nf-focus inline-flex items-center justify-center gap-2 rounded-full bg-[#e50914] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_24px_rgba(229,9,20,0.45)] transition-all hover:scale-[1.03] hover:bg-[#ff1f2d] active:scale-95 sm:px-6 sm:py-3 sm:text-sm cursor-pointer"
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
                            className="nf-focus inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-black/55 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition-all hover:border-white/45 hover:bg-white/15 active:scale-95 sm:px-5 sm:py-3 sm:text-sm cursor-pointer"
                            aria-label={`More details about ${itemTitle}`}
                          >
                            <Info className="h-4 w-4" aria-hidden="true" />
                            <span>Details</span>
                          </button>
                        </div>
                      </div>
                    </div>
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
              className="nf-focus pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white shadow-2xl backdrop-blur-md transition-all hover:scale-105 hover:border-white/30 hover:bg-[#e50914] active:scale-95 md:h-12 md:w-12 cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goToNext}
              className="nf-focus pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white shadow-2xl backdrop-blur-md transition-all hover:scale-105 hover:border-white/30 hover:bg-[#e50914] active:scale-95 md:h-12 md:w-12 cursor-pointer"
              aria-label="Next slide"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Clean indicator pills below the carousel */}
      {items.length > 1 && (
        <div className="relative z-20 mt-4 flex items-center justify-center gap-1.5" role="tablist" aria-label="Slide indicators">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goToSlide(i)}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
                i === activeItemIndex ? 'w-7 bg-[#e50914] shadow-[0_0_10px_rgba(229,9,20,0.8)]' : 'w-2 bg-white/25 hover:bg-white/50'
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
