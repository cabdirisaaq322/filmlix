'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Play,
  Pause,
  Plus,
  Check,
  Share2,
  Star,
  ChevronDown,
  ChevronLeft,
  Layers,
  Film,
  Tv,
  Calendar,
  Clock,
  ThumbsUp,
  Users,
  Sparkles,
  MessageCircle,
  ArrowLeft,
} from 'lucide-react';
import Link from 'next/link';
import { toggleFavorite, isFavorite } from '@/lib/favorites';
import { VidSrcPlayer } from '@/components/VidSrcPlayer';
import { saveContinueWatching } from '@/lib/history';
import {
  TMDBDetails,
  TMDBEpisode,
  TMDBVideo,
  BLOCKLISTED_MOVIE_IDS,
  getSeasonDetails,
  getBackdropUrl,
  getPosterUrl,
  MOVIE_GENRES,
  TV_GENRES,
} from '@/lib/tmdb';
import { useBlockedMovieIds } from '@/lib/blocklist-client';
import { MediaCard } from '@/components/MediaCard';
import { CastMember } from '@/components/CastMember';
import { BottomFloatingDock } from '@/components/BottomFloatingDock';
import { extractPalette } from '@/lib/color-palette';
import { DownloadButton } from '@/components/DownloadButton';
import { cn } from '@/lib/utils';

interface WatchPageClientProps {
  type: 'movie' | 'tv';
  tmdbId: number;
  details: TMDBDetails;
  initialSeason?: number;
  initialEpisode?: number;
  initialTime?: number;
}

export function WatchPageClient({
  type,
  tmdbId,
  details,
  initialSeason = 1,
  initialEpisode = 1,
  initialTime = 0,
}: WatchPageClientProps) {
  const searchParams = useSearchParams();
  const seasonParam = parseInt(searchParams.get('season') || '', 10);
  const episodeParam = parseInt(searchParams.get('episode') || '', 10);
  const timeParam = parseInt(searchParams.get('t') || '', 10);
  const resolvedInitialSeason = !isNaN(seasonParam) && seasonParam >= 1 ? seasonParam : initialSeason;
  const resolvedInitialEpisode = !isNaN(episodeParam) && episodeParam >= 1 ? episodeParam : initialEpisode;
  const resolvedInitialTime = !isNaN(timeParam) && timeParam >= 0 ? timeParam : initialTime;

  const title = details.title || details.name || 'Unknown Title';
  const year = details.release_date?.slice(0, 4) || details.first_air_date?.slice(0, 4) || '';
  const lastAirDate = details.last_air_date?.slice(0, 4);
  const yearRange = lastAirDate ? `${year}–${lastAirDate}` : year;
  const genres = details.genres || [];
  const seasons = details.seasons?.filter((s) => s.season_number > 0) || [];
  const hasEpisodes = type === 'tv' && seasons.length > 0;

  const [isPlaying, setIsPlaying] = useState(false);
  const [playAnim, setPlayAnim] = useState(false);
  const [activeTab, setActiveTab] = useState<'episodes' | 'more' | 'trailers'>(
    hasEpisodes ? 'episodes' : 'more'
  );
  const [selectedSeason, setSelectedSeason] = useState(resolvedInitialSeason);
  const [selectedEpisode, setSelectedEpisode] = useState(resolvedInitialEpisode);
  const [seasonEpisodes, setSeasonEpisodes] = useState<TMDBEpisode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [palette, setPalette] = useState<{
    dominant: string;
    accent: string;
    bg: string;
    text: string;
  } | null>(null);

  const playerSectionRef = useRef<HTMLDivElement>(null);

  const blockedIds = useBlockedMovieIds();
  const isTitleBlocked = BLOCKLISTED_MOVIE_IDS.includes(tmdbId) || blockedIds.includes(tmdbId);

  // Extract dynamic palette from backdrop
  useEffect(() => {
    if (!details.backdrop_path) {
      setPalette(null);
      return;
    }
    extractPalette(getBackdropUrl(details.backdrop_path, 'w780')).then(setPalette);
  }, [details.backdrop_path]);

  useEffect(() => {
    if (isTitleBlocked) return;
    setIsFav(isFavorite(type, tmdbId));
  }, [type, tmdbId, isTitleBlocked]);

  useEffect(() => {
    if (isTitleBlocked) return;
    saveContinueWatching({
      type,
      id: tmdbId,
      title: details.title || details.name || 'Unknown',
      poster_path: details.poster_path,
      season: selectedSeason,
      episode: selectedEpisode,
      progress: Math.max(0, resolvedInitialTime),
    });
  }, [type, tmdbId, details.poster_path, details.title, details.name, selectedSeason, selectedEpisode, resolvedInitialTime, isTitleBlocked]);

  useEffect(() => {
    if (type !== 'tv') return;
    let cancelled = false;
    setLoadingEpisodes(true);
    getSeasonDetails(tmdbId, selectedSeason)
      .then((data) => {
        if (!cancelled) setSeasonEpisodes(data.episodes || []);
      })
      .catch(() => {
        if (!cancelled) setSeasonEpisodes([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingEpisodes(false);
      });
    return () => {
      cancelled = true;
    };
  }, [type, tmdbId, selectedSeason]);

  const handlePlay = useCallback(() => {
    setPlayAnim(true);
    setTimeout(() => setPlayAnim(false), 300);
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return next;
    });
  }, []);

  const handleEpisodeSelect = useCallback(
    (seasonNum: number, episodeNum: number) => {
      setSelectedSeason(seasonNum);
      setSelectedEpisode(episodeNum);
      setIsPlaying(true);
      const url = `/watch/${type}/${tmdbId}?season=${seasonNum}&episode=${episodeNum}&mode=watch`;
      window.history.pushState({}, '', url);
      playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [type, tmdbId]
  );

  const handleNextEpisode = useCallback(() => {
    const nextEp = selectedEpisode + 1;
    handleEpisodeSelect(selectedSeason, nextEp);
  }, [selectedEpisode, selectedSeason, handleEpisodeSelect]);

  const handleToggleFavorite = useCallback(() => {
    const next = toggleFavorite({
      type,
      id: tmdbId,
      title: details.title || details.name || 'Unknown',
      poster_path: details.poster_path,
    });
    setIsFav(next);
  }, [type, tmdbId, details.poster_path, details.title, details.name]);

  const handleShare = useCallback(async () => {
    const shareData = {
      title,
      text: `${title} ${year}`.trim(),
      url: window.location.href,
    };

    if (typeof window !== 'undefined' && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fall through to clipboard
      }
    }

    if (typeof window !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [title, year]);

  const runtime = details.runtime || details.episode_run_time?.[0] || 0;
  const formatRuntime = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };
  const endTime = runtime
    ? new Date(Date.now() + runtime * 60 * 1000).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';
  const cast = details.credits?.cast?.slice(0, 16) || [];
  const director =
    details.credits?.crew?.find((c) => c.job === 'Director')?.name || 'Unknown Director';
  const genreSlugMap: Record<string, string> = {};
  for (const g of [...MOVIE_GENRES, ...TV_GENRES]) {
    genreSlugMap[g.name.toLowerCase()] = g.slug;
  }
  const backdropUrl = getBackdropUrl(details.backdrop_path, 'original');
  const ambientUrl = getBackdropUrl(details.backdrop_path, 'w780');
  const posterUrl = getPosterUrl(details.poster_path, 'w500');

  const dominant = palette?.dominant || '#e50914';
  const accentBg = palette?.bg || 'rgba(229, 9, 20, 0.15)';
  const surfaceBorder = palette ? `${palette.dominant}40` : 'white/10';

  const recommendationGenreIds = new Set(genres.map((genre) => genre.id));
  const recommended = (() => {
    const seen = new Set<number>();
    const merged = [
      ...(details.similar?.results ?? []),
      ...(details.recommendations?.results ?? []),
    ].filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
    const base = merged.filter((item) => item.id !== tmdbId && Boolean(item.poster_path));
    const byGenre = base.filter(
      (item) =>
        recommendationGenreIds.size === 0 ||
        item.genre_ids?.some((genreId) => recommendationGenreIds.has(genreId))
    );
    const pool = byGenre.length > 0 ? byGenre : base;
    return [...pool]
      .sort((a, b) => (b.vote_average ?? 0) - (a.vote_average ?? 0))
      .map((item) => ({
        ...item,
        media_type: type,
      }))
      .slice(0, 12);
  })();

  const trailers = (details.videos?.results || [])
    .filter((v: TMDBVideo) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'))
    .slice(0, 6);

  const studios = details.production_companies?.slice(0, 4) || [];
  const inCollection = details.collection || null;
  const countries = details.production_countries?.slice(0, 2) || [];
  const languages = details.spoken_languages?.slice(0, 2) || [];

  if (isTitleBlocked) {
    return (
      <div className="min-h-screen bg-[#06060a] text-white pb-24 pt-[72px]">
        <div className="nf-row-pad pt-24 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-2xl">
            🚫
          </div>
          <h1 className="mb-2 text-2xl font-bold text-white">This title is currently not available</h1>
          <p className="mb-6 text-sm text-slate-400">
            This title has been restricted per content availability guidelines.
          </p>
          <Link
            href="/"
            className="nf-focus inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.14]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative select-none min-h-screen text-white',
        'bg-[#06060a] pt-20 md:pt-24',
        'lg:pb-0',
        isPlaying ? 'pb-24' : 'pb-24'
      )}
    >
      {/* Back button + brand */}
      <div className="nf-row-pad pt-2">
        <Link
          href="/"
          className="nf-focus inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/50 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/[0.1] sm:px-4 sm:py-2.5"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </Link>
      </div>
      <div className="nf-row-pad pt-2">
        <DownloadButton
          href={
            type === 'movie'
              ? `https://streamrip.fun/movie/${tmdbId}`
              : `https://streamrip.fun/tv/${tmdbId}/${initialSeason}/${initialEpisode}`
          }
        />
      </div>

      {/* Ambient glow tinted to movie palette */}
      {ambientUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden opacity-30 blur-3xl"
        >
          <img src={ambientUrl} alt="" className="h-full w-full scale-110 object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06060a]/30 via-[#06060a]/75 to-[#06060a]" />
        </div>
      )}

      {/* ============ MOBILE / TABLET TOP BAR (< lg) ============ */}
      <div className="fixed top-0 left-0 right-0 z-[60] lg:hidden px-4 py-3.5">
        <div className="flex items-center justify-between">
          <button
            onClick={() => window.history.back()}
            className="nf-focus flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.08] text-white transition-colors hover:bg-white/[0.12]"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center justify-center flex-1">
            <span className="text-xs font-bold uppercase tracking-tighter text-white">
              {type === 'tv' ? 'TV Series' : 'Movie'}
            </span>
          </div>
          <button
            onClick={handleShare}
            className="nf-focus flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.08] text-white transition-colors hover:bg-white/[0.12]"
            aria-label="Share"
          >
            <MessageCircle className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        className={cn(
          'relative z-10 mx-auto max-w-[1440px] space-y-10 pt-3 md:space-y-12 md:pt-5',
          isPlaying ? 'pb-24' : 'pb-24'
        )}
      >
        {/* COMPACT BREADCRUMB BAR */}
        <div className="nf-row-pad lg:hidden">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Link
              href={type === 'tv' ? '/tv' : '/movies'}
              className="nf-focus inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{type === 'tv' ? 'TV Shows' : 'Movies'}</span>
            </Link>
            <span className="text-slate-600" aria-hidden="true">/</span>
            <span className="truncate text-slate-300">{title}</span>
          </div>
        </div>

        {/* ============ HERO PLAYER ============ */}
        <div ref={playerSectionRef} className="nf-row-pad">
          <VidSrcPlayer
            type={type}
            tmdbId={tmdbId}
            imdbId={details.external_ids?.imdb_id ?? null}
            season={selectedSeason}
            episode={selectedEpisode}
            initialTime={resolvedInitialTime}
            title={title}
            releaseYear={yearRange}
            voteAverage={details.vote_average}
            backdropUrl={backdropUrl}
            isPlaying={isPlaying}
            onPlay={handlePlay}
            onNextEpisode={type === 'tv' ? handleNextEpisode : undefined}
            hasNextEpisode={type === 'tv' && seasonEpisodes.length > selectedEpisode}
          />
        </div>

        {/* ============ EDITORIAL TITLE & METADATA CARD ============ */}
        <section className="nf-row-pad" aria-label="Title details">
          <div
            className={cn(
              'overflow-hidden rounded-2xl border p-5 shadow-[0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-7 md:p-9',
              `border-${surfaceBorder}`,
              `bg-gradient-to-br from-[#0d0e16]/90 via-[#0b0c12]/90 to-[#090a0f]/90`,
            )}
            style={
              palette
                ? {
                    background: `linear-gradient(to bottom right, rgba(${hexToRgb(palette.dominant).join(', ')}, 0.12), rgba(11, 12, 20, 0.90), rgba(9, 10, 15, 0.90))`,
                  }
                : {}
            }
          >
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
              {/* Poster thumbnail (desktop/tablet) */}
              {details.poster_path && (
                <div className="hidden shrink-0 md:block">
                  <div className="aspect-[2/3] w-[180px] overflow-hidden rounded-xl border border-white/[0.1] bg-[#141520] shadow-2xl lg:w-[205px]">
                    <img
                      src={posterUrl}
                      alt={`${title} poster`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              )}

              {/* Details */}
              <div className="min-w-0 flex-1 space-y-5">
                <div className="space-y-3">
                  {/* Type + status pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white">
                      {type === 'tv' ? <Tv className="h-3 w-3" aria-hidden="true" /> : <Film className="h-3 w-3" aria-hidden="true" />}
                      {type === 'tv' ? 'TV Series' : 'Movie'}
                    </span>
                    {details.status && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-300">
                        {details.status}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h1 className={cn('text-balance font-black tracking-tight text-white italic', 'text-2xl sm:text-4xl lg:text-[42px] lg:leading-[1.1]')}>
                    {title}
                  </h1>

                  {/* Meta line */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-slate-300 sm:text-sm">
                    {details.vote_average > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.08] px-2 py-0.5 text-white font-bold">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-white" aria-hidden="true" />
                        {details.vote_average.toFixed(1)}
                      </span>
                    )}
                    {yearRange && (
                      <span className="inline-flex items-center gap-1.5 text-white">
                        <Calendar className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        {yearRange}
                      </span>
                    )}
                    {runtime > 0 && (
                      <span className="inline-flex items-center gap-1.5 text-white">
                        <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        {formatRuntime(runtime)}
                      </span>
                    )}
                  </div>

                  {/* Director */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-slate-300 sm:text-sm">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-slate-500">Director:</span>
                      <span className="text-white">{director}</span>
                    </span>
                  </div>

                  {/* Genre pills */}
                  {genres.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {genres.slice(0, 5).map((g) => {
                        const slug = genreSlugMap[g.name.toLowerCase()];
                        return (
                          <Link
                            key={g.id}
                            href={slug ? `/genre/${slug}` : `/genre/${encodeURIComponent(g.name)}`}
                            className="nf-focus rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs font-medium text-white transition-colors hover:border-white/25 hover:bg-white/[0.08]"
                          >
                            {g.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {/* Synopsis with Read More toggle */}
                  <div className="relative">
                    <p className="max-w-3xl text-sm leading-relaxed text-slate-300/90 sm:text-[15.5px] line-clamp-3">
                      {details.overview || 'Stream this title in stunning high definition on FilmFlix.'}
                    </p>
                    <button
                      type="button"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-white transition-colors cursor-pointer"
                      aria-expanded="false"
                    >
                      Read More
                      <span aria-hidden="true">…</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Metadata Card: Runtime (Ends ...), Language, Release Date, Budget, Revenue, Studios, Collection */}
            <div className="mt-6 border border-white/[0.06] rounded-xl bg-[#0e0f18]/60 p-4 backdrop-blur-sm">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-sm">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-tighter">Runtime</span>
                  <span className="text-white font-medium">
                    {runtime > 0 ? `${formatRuntime(runtime)}` + (endTime ? ` · Ends ${endTime}` : '') : '—'}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-tighter">Language</span>
                  <span className="text-white font-medium">
                    {languages.length > 0 ? languages.map((l: { name: string }) => l.name).join(', ') : '—'}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-tighter">Release Date</span>
                  <span className="text-white font-medium">
                    {details.release_date || details.first_air_date || '—'}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-tighter">Budget</span>
                  <span className="text-white font-medium">
                    {type === 'movie' && details.budget ? `$${details.budget.toLocaleString()}` : '—'}
                  </span>
                </div>
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-tighter">Revenue</span>
                  <span className="text-white font-medium">
                    {type === 'movie' && details.revenue ? `$${details.revenue.toLocaleString()}` : '—'}
                  </span>
                </div>
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-tighter">Studios</span>
                  <span className="text-white font-medium text-[11px]">
                    {studios.length > 0 ? studios.map((s: { name: string }) => s.name).join(', ') : '—'}
                  </span>
                </div>
              </div>

              {/* Collection row */}
              {inCollection && (
                <div className="mt-4 flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.03] p-3">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-tighter">Collection</span>
                  <Link
                    href={`/watch/movie/${inCollection.id}`}
                    className="text-sm font-medium text-white hover:text-white"
                  >
                    {inCollection.name}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Unified Action Bar (desktop) */}
        {!isPlaying && (
          <section className="nf-row-pad lg:hidden">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handlePlay}
                className="nf-focus inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-3 text-sm font-black text-black shadow-[0_8px_24px_rgba(255,255,255,0.25)] transition-all hover:scale-[1.03] hover:bg-white/95 active:scale-95 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Play</span>
              </button>
              <div className="inline-flex items-center rounded-full border border-white/15 bg-black/60 px-1 py-1 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  aria-label={isFav ? 'Remove from watchlist' : 'Add to watchlist'}
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200',
                    isFav
                      ? 'text-emerald-400 bg-white/10 shadow-[0_0_10px_rgba(52,211,153,0.35)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
                  )}
                >
                  {isFav ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
                </button>
                <span className="mx-1 h-3 w-px bg-white/20" aria-hidden="true" />
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Details"
                  className="flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 text-slate-300 hover:text-white hover:bg-white/[0.08]"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* TOP CAST */}
        {cast.length > 0 && (
          <section className="nf-row-pad" aria-label="Cast">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="h-5 w-1 rounded-full bg-[#e50914]" aria-hidden="true" />
              <Users className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <h2 className="text-[17px] font-bold tracking-tight text-white md:text-[20px]">
                Top Cast
              </h2>
            </div>
            <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
              {cast.map((person) => (
                <CastMember key={person.id} person={person} />
              ))}
            </div>
          </section>
        )}

        {/* TABS & CONTENT */}
        <section className="nf-row-pad space-y-6" aria-label="Additional content">
          {/* Pill / underline tab bar */}
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.07]">
            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto" role="tablist">
              {hasEpisodes && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'episodes'}
                  onClick={() => setActiveTab('episodes')}
                  className={cn(
                    'relative inline-flex items-center gap-2 whitespace-nowrap px-4 py-3 text-xs font-semibold transition-colors sm:text-sm cursor-pointer',
                    activeTab === 'episodes' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  )}
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>Episodes</span>
                  {activeTab === 'episodes' && (
                    <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#e50914]" aria-hidden="true" />
                  )}
                </button>
              )}

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'more'}
                onClick={() => setActiveTab('more')}
                className={cn(
                  'relative inline-flex items-center gap-2 whitespace-nowrap px-4 py-3 text-xs font-semibold transition-colors sm:text-sm cursor-pointer',
                  activeTab === 'more' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>More Like This</span>
                {recommended.length > 0 && (
                  <span className="rounded-full bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                    {recommended.length}
                  </span>
                )}
                {activeTab === 'more' && (
                  <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#e50914]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'trailers'}
                onClick={() => setActiveTab('trailers')}
                className={cn(
                  'relative inline-flex items-center gap-2 whitespace-nowrap px-4 py-3 text-xs font-semibold transition-colors sm:text-sm cursor-pointer',
                  activeTab === 'trailers' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <Film className="h-4 w-4" aria-hidden="true" />
                <span>Trailers</span>
                {trailers.length > 0 && (
                  <span className="rounded-full bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                    {trailers.length}
                  </span>
                )}
                {activeTab === 'trailers' && (
                  <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#e50914]" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* EPISODES TAB */}
          {activeTab === 'episodes' && type === 'tv' && (
            <div className="space-y-5">
              {seasons.length > 0 && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs font-medium text-slate-400 sm:text-sm">
                    Showing episodes for <span className="font-semibold text-white">Season {selectedSeason}</span>
                  </p>
                  <div className="relative w-full sm:w-auto">
                    <select
                      value={selectedSeason}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setSelectedSeason(val);
                        setSelectedEpisode(1);
                        setIsPlaying(false);
                      }}
                      className="nf-focus w-full appearance-none rounded-xl border border-white/[0.12] bg-[#0e0f18] py-2.5 pl-4 pr-10 text-sm font-semibold text-white transition-colors hover:border-white/25 sm:w-auto cursor-pointer"
                    >
                      {seasons.map((s) => (
                        <option key={s.season_number} value={s.season_number} className="bg-[#0e0f18] text-white">
                          Season {s.season_number} ({s.episode_count} Episodes)
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  </div>
                </div>
              )}

              {loadingEpisodes && (
                <div className="space-y-2.5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3 animate-pulse">
                      <div className="aspect-video w-32 shrink-0 rounded-lg bg-white/[0.05] sm:w-44" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-1/3 rounded bg-white/[0.06]" />
                        <div className="h-3.5 w-full rounded bg-white/[0.04]" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!loadingEpisodes && seasonEpisodes.length === 0 && (
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] py-12 text-center text-sm text-slate-400">
                  No episodes found for Season {selectedSeason}.
                </div>
              )}

              {!loadingEpisodes && seasonEpisodes.length > 0 && (
                <div className="space-y-2.5">
                  {seasonEpisodes.map((ep) => {
                    const isCurrent = ep.episode_number === selectedEpisode;
                    const epUrl = getBackdropUrl(ep.still_path, 'w342');
                    const epRuntime = ep.runtime ? `${ep.runtime}m` : '';
                    return (
                      <button
                        key={ep.id}
                        type="button"
                        onClick={() => handleEpisodeSelect(selectedSeason, ep.episode_number)}
                        className={cn(
                          'group relative flex w-full items-start gap-3.5 rounded-xl border p-3 text-left transition-all duration-200 sm:items-center sm:gap-5 sm:p-4 cursor-pointer',
                          isCurrent
                            ? 'border-red-500/35 bg-red-600/[0.08] shadow-[0_8px_28px_rgba(0,0,0,0.4)]'
                            : 'border-white/[0.06] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]'
                        )}
                      >
                        <span
                          className={cn(
                            'hidden w-8 shrink-0 text-center text-lg font-bold sm:block',
                            isCurrent ? 'text-[#e50914]' : 'text-slate-500 group-hover:text-slate-300'
                          )}
                        >
                          {String(ep.episode_number).padStart(2, '0')}
                        </span>

                        <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-[#12131c] sm:w-44">
                          <img
                            src={epUrl}
                            alt={ep.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-black/30 transition-colors group-hover:bg-black/45" />
                          <div
                            className={cn(
                              'absolute inset-0 flex items-center justify-center transition-opacity',
                              isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            )}
                          >
                            <span
                              className={cn(
                                'flex h-9 w-9 items-center justify-center rounded-full shadow-lg',
                                isCurrent ? 'bg-[#e50914] text-white' : 'bg-white text-black'
                              )}
                            >
                              <Play className="ml-0.5 h-4 w-4 fill-current" />
                            </span>
                          </div>
                          {isCurrent && (
                            <div className="absolute inset-x-0 bottom-0 h-1 bg-[#e50914]" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="line-clamp-1 text-sm font-bold text-white sm:text-base">
                              <span className="mr-1.5 text-slate-400 sm:hidden">{ep.episode_number}.</span>
                              {ep.name}
                            </h3>
                            {epRuntime && (
                              <span className="shrink-0 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-slate-300">
                                {epRuntime}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400 sm:text-[13.5px]">
                            {ep.overview || 'Episode description unavailable.'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* MORE LIKE THIS TAB */}
          {activeTab === 'more' && (
            <div>
              {recommended.length === 0 ? (
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] py-12 text-center text-sm text-slate-400">
                  No similar titles available.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                  {recommended.map((item) => (
                    <MediaCard key={`${item.media_type}-${item.id}`} {...item} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TRAILERS TAB */}
          {activeTab === 'trailers' && (
            <div>
              {trailers.length === 0 ? (
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] py-12 text-center text-sm text-slate-400">
                  No trailers available for this title.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {trailers.map((video) => (
                    <button
                      key={video.id}
                      type="button"
                      onClick={() => window.open(`https://www.youtube.com/watch?v=${video.key}`, '_blank', 'noopener,noreferrer')}
                      className="group relative aspect-video w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#12131c] text-left transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:shadow-2xl cursor-pointer"
                    >
                      <img
                        src={`https://img.youtube.com/vi/${video.key}/maxresdefault.jpg`}
                        alt={video.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white shadow-xl backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#e50914] group-hover:bg-[#e50914]">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </span>
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-3.5">
                        <h3 className="line-clamp-1 text-sm font-bold text-white">{video.name}</h3>
                        <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-300/80">
                          {video.type}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Bottom-center floating dock (mobile/tablet only, hidden during playback) */}
      <BottomFloatingDock
        hide={true}
        tint={dominant}
      />
    </div>
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const m = hex.replace('#', '').match(/[\\da-f]{2}/gi);
  if (!m) return [229, 9, 20];
  return [parseInt(m[0], 16), parseInt(m[1], 16), parseInt(m[2], 16)] as [number, number, number];
}
