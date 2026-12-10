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
  Layers,
  Film,
  Tv,
  Calendar,
  Clock,
  ThumbsUp,
  Info,
  Maximize,
} from 'lucide-react';
import Link from 'next/link';
import { toggleFavorite, isFavorite } from '@/lib/favorites';
import { VidSrcPlayer } from '@/components/VidSrcPlayer';
import { saveContinueWatching } from '@/lib/history';
import {
  TMDBDetails,
  TMDBEpisode,
  TMDBMovie,
  TMDBVideo,
  TMDBTVShow,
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
import { cn } from '@/lib/utils';

interface WatchPageClientProps {
  type: 'movie' | 'tv';
  tmdbId: number;
  details: TMDBDetails;
  initialSeason?: number;
  initialEpisode?: number;
}

export function WatchPageClient({
  type,
  tmdbId,
  details,
  initialSeason = 1,
  initialEpisode = 1,
}: WatchPageClientProps) {
  const searchParams = useSearchParams();
  const seasonParam = parseInt(searchParams.get('season') || '', 10);
  const episodeParam = parseInt(searchParams.get('episode') || '', 10);
  const resolvedInitialSeason = !isNaN(seasonParam) && seasonParam >= 1 ? seasonParam : initialSeason;
  const resolvedInitialEpisode = !isNaN(episodeParam) && episodeParam >= 1 ? episodeParam : initialEpisode;

  const title = details.title || details.name || 'Unknown Title';
  const year = details.release_date?.slice(0, 4) || details.first_air_date?.slice(0, 4) || '';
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

  const playerSectionRef = useRef<HTMLDivElement>(null);

  const blockedIds = useBlockedMovieIds();
  const isTitleBlocked = BLOCKLISTED_MOVIE_IDS.includes(tmdbId) || blockedIds.includes(tmdbId);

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
    });
  }, [type, tmdbId, details.poster_path, details.title, details.name, selectedSeason, selectedEpisode, isTitleBlocked]);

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
    return () => { cancelled = true; };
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

  const handleEpisodeSelect = useCallback((seasonNum: number, episodeNum: number) => {
    setSelectedSeason(seasonNum);
    setSelectedEpisode(episodeNum);
    setIsPlaying(true);
    const url = `/watch/${type}/${tmdbId}?season=${seasonNum}&episode=${episodeNum}&mode=watch`;
    window.history.pushState({}, '', url);
    playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [type, tmdbId]);

  const handleNextEpisode = useCallback(() => {
    const nextEp = selectedEpisode + 1;
    handleEpisodeSelect(selectedSeason, nextEp);
  }, [selectedEpisode, selectedSeason, handleEpisodeSelect]);

  const handleToggleFavorite = useCallback(() => {
    setIsFav((prev) =>
      toggleFavorite({
        type,
        id: tmdbId,
        title: details.title || details.name || 'Unknown',
        poster_path: details.poster_path,
      })
    );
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
        // User canceled or share failed — fall through to clipboard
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
  const cast = details.credits?.cast?.slice(0, 15) || [];
  const genreSlugMap: Record<string, string> = {};
  for (const g of [...MOVIE_GENRES, ...TV_GENRES]) {
    genreSlugMap[g.name.toLowerCase()] = g.slug;
  }
  const backdropUrl = getBackdropUrl(details.backdrop_path, 'original');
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

  if (isTitleBlocked) {
    return (
      <div className="min-h-screen bg-black text-white pb-24 pt-[68px]">
        <div className="nf-row-pad text-center pt-24">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/[0.1] text-3xl ring-1 ring-white/[0.1]">
            🚫
          </div>
          <h2 className="mb-2 text-2xl font-bold text-white">This title is currently not available</h2>
          <p className="mb-6 text-slate-400">This title has been restricted per content availability guidelines.</p>
          <Link href="/" className="nf-focus inline-flex items-center gap-2 rounded-lg border border-white/[0.2] bg-white/[0.05] px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/[0.1] transition-colors cursor-pointer">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white overflow-y-auto pb-32 pt-3 md:pt-5">
      {/* HERO PLAYER */}
      <div ref={playerSectionRef} className="nf-row-pad">
        <VidSrcPlayer
          type={type}
          tmdbId={tmdbId}
          imdbId={details.external_ids?.imdb_id ?? null}
          season={selectedSeason}
          episode={selectedEpisode}
          title={title}
          releaseYear={year}
          voteAverage={details.vote_average}
          backdropUrl={backdropUrl}
          isPlaying={isPlaying}
          onPlay={handlePlay}
          onNextEpisode={type === 'tv' ? handleNextEpisode : undefined}
          hasNextEpisode={type === 'tv' && seasonEpisodes.length > selectedEpisode}
        />
      </div>

      {/* TITLE & METADATA */}
      <div className="nf-row-pad">
        <div className="md:max-w-6xl md:mx-auto">
          <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02] px-6 py-8 sm:px-8 sm:py-10">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">{title}</h1>
                <div className="flex items-center gap-3 mt-3 text-sm text-slate-400">
                  {year && <span>{year}</span>}
                  <span className="w-px h-4 bg-white/[0.1]" aria-hidden="true" />
                  {type === 'tv' ? (
                    <span>{seasons.length || 1} Seasons</span>
                  ) : runtime > 0 ? (
                    <span>{formatRuntime(runtime)}</span>
                  ) : null}
                  {genres.slice(0, 4).map((g) => {
                    const slug = genreSlugMap[g.name.toLowerCase()];
                    return (
                      <Link
                        key={g.id}
                        href={slug ? `/genre/${slug}` : `/genre/${encodeURIComponent(g.name)}`}
                        className="no-scrollbar"
                      >
                        <span className="px-2.5 py-0.5 rounded border border-white/[0.1] text-xs text-slate-300 hover:text-white transition-colors cursor-pointer">
                          {g.name}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  onClick={handlePlay}
                  className={cn(
                    'nf-focus flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-black shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer',
                    isPlaying ? 'bg-white text-black' : 'bg-white text-black'
                  )}
                >
                  {playAnim ? (
                    <Play className="h-5 w-5 fill-current animate-pulse" />
                  ) : (
                    isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />
                  )}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
              </div>
            </div>

            <p className="text-slate-300 leading-relaxed text-lg max-w-2xl mb-8">
              {details.overview || 'Stream this title in stunning high definition.'}
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleFavorite}
                className="nf-focus flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.02] backdrop-blur-md hover:border-white/[0.2] hover:bg-white/[0.05] transition-all cursor-pointer"
                title={isFav ? 'Remove from My List' : 'Add to My List'}
              >
                {isFav ? (
                  <Check className="h-5 w-5 text-white" />
                ) : (
                  <Plus className="h-5 w-5" />
                )}
              </button>
              <button
                onClick={() => setLiked((p) => !p)}
                className={cn(
                  'nf-focus flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all hover:scale-105 cursor-pointer',
                  liked
                    ? 'border-white/[0.2] bg-white/[0.1] text-white shadow-lg'
                    : 'border-white/[0.1] bg-white/[0.02] text-white hover:border-white/[0.2] hover:bg-white/[0.05]'
                )}
                title="Rate Title"
              >
                <ThumbsUp className="h-5 w-5" />
              </button>
              <button
                onClick={handleShare}
                className="nf-focus flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.02] backdrop-blur-md hover:border-white/[0.2] hover:bg-white/[0.05] transition-all cursor-pointer"
                title="Share"
              >
                <Share2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CAST */}
      {cast.length > 0 && (
        <div className="nf-row-pad">
          <div className="md:max-w-6xl md:mx-auto">
            <h3 className="text-[16px] font-bold text-white mb-4 flex items-center gap-2">
              <Layers className="h-4 w-4" />
              Cast
            </h3>
            <div className="flex overflow-x-auto gap-4 no-scrollbar pb-2 sm:pb-0">
              {cast.map((person) => (
                <CastMember key={person.id} person={person} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TABS */}
      <div className="nf-row-pad border-b border-white/[0.08]">
        <div className="md:max-w-6xl md:mx-auto">
          <div className="flex overflow-x-auto gap-1 no-scrollbar pb-4 sm:pb-0">
            {hasEpisodes && (
              <button
                onClick={() => setActiveTab('episodes')}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 text-xs font-bold transition-all border-b-2 whitespace-nowrap',
                  activeTab === 'episodes'
                    ? 'border-white text-white pb-[2px]'
                    : 'border-transparent text-slate-400 hover:text-white hover:border-white/20'
                )}
              >
                <Layers className="h-4 w-4" /> Episodes
              </button>
            )}
            <button
              onClick={() => setActiveTab('more')}
              className={cn(
                'flex items-center gap-2 px-4 py-2 text-xs font-bold transition-all border-b-2 whitespace-nowrap',
                activeTab === 'more'
                  ? 'border-white text-white pb-[2px]'
                  : 'border-transparent text-slate-400 hover:text-white hover:border-white/20'
              )}
            >
              <Layers className="h-4 w-4" /> More Like This
            </button>
            <button
              onClick={() => setActiveTab('trailers')}
              className={cn(
                'flex items-center gap-2 px-4 py-2 text-xs font-bold transition-all border-b-2 whitespace-nowrap',
                activeTab === 'trailers'
                  ? 'border-white text-white pb-[2px]'
                  : 'border-transparent text-slate-400 hover:text-white hover:border-white/20'
              )}
            >
              <Film className="h-4 w-4" /> Trailers &amp; More
            </button>
          </div>
        </div>
      </div>

      {/* SEASON SELECTOR (TV) */}
      {type === 'tv' && seasons.length > 0 && (
        <div className="nf-row-pad">
          <div className="md:max-w-6xl md:mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <h3 className="text-[16px] font-bold text-white flex items-center gap-2">
                <Layers className="h-4 w-4" />
                Episodes
              </h3>
              <div className="w-full sm:w-auto">
                <div className="relative">
                  <select
                    value={selectedSeason}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setSelectedSeason(val);
                      setSelectedEpisode(1);
                      setIsPlaying(false);
                    }}
                    className="nf-focus appearance-none w-full sm:w-auto rounded-lg border border-white/[0.1] bg-white/[0.02] px-4 py-2 text-sm font-medium text-white hover:border-white/[0.2] cursor-pointer shadow-lg"
                  >
                    {seasons.map((s) => (
                      <option key={s.season_number} value={s.season_number}>
                        Season {s.season_number} ({s.episode_count} Episodes)
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT */}
      <div className="md:max-w-6xl md:mx-auto nf-row-pad pb-24">
        {activeTab === 'episodes' && type === 'tv' && (
          <section className="space-y-6">
            {type === 'tv' && seasons.length === 0 && (
              <p className="text-sm text-slate-400 py-6">No seasons available.</p>
            )}
            {loadingEpisodes && (
              <div className="divide-y divide-white/[0.05]">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 py-3.5 px-2 sm:py-5 sm:px-4 animate-pulse">
                    <div className="hidden sm:block text-xl md:text-2xl font-medium text-slate-500 w-8 text-center flex-shrink-0">01</div>
                    <div className="w-28 xs:w-32 sm:w-40 md:w-44 aspect-video rounded-md bg-white/[0.03] flex-shrink-0" />
                    <div className="flex-1 min-w-0 ml-3 sm:ml-4 space-y-1.5">
                      <div className="h-5 w-1/3 bg-white/[0.03] rounded" />
                      <div className="h-4 w-full bg-white/[0.03] rounded" />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {!loadingEpisodes && seasonEpisodes.length === 0 && (
              <p className="text-sm text-slate-400 py-6">No episodes found for Season {selectedSeason}.</p>
            )}
            {!loadingEpisodes && seasonEpisodes.length > 0 && (
              <div className="flex flex-col divide-y divide-white/[0.05]">
                {seasonEpisodes.map((ep) => {
                  const isCurrent = ep.episode_number === selectedEpisode;
                  const epUrl = getBackdropUrl(ep.still_path, 'w342');
                  const epRuntime = ep.runtime ? `${ep.runtime}m` : '';
                  return (
              <div key={ep.id} className="flex items-center gap-3 sm:gap-4">
                <button
                      onClick={() => handleEpisodeSelect(selectedSeason, ep.episode_number)}
                      className={cn(
                        'group relative flex items-start gap-3 py-3.5 px-2 sm:py-5 sm:px-4 transition-colors rounded-md cursor-pointer',
                        isCurrent
                          ? 'bg-white/[0.05]'
                          : 'hover:bg-white/[0.03]'
                      )}
                    >
                      <span className="hidden sm:block text-xl md:text-2xl font-medium text-slate-400 w-8 text-center flex-shrink-0">
                        {ep.episode_number}
                      </span>
                      <div className="relative w-28 xs:w-32 sm:w-40 md:w-44 aspect-video rounded-md overflow-hidden flex-shrink-0 bg-white/[0.02]">
                        <img
                          src={epUrl}
                          alt=""
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black shadow-lg">
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                          </span>
                        </div>
                        {isCurrent && (
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/[0.2]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 ml-3 sm:ml-4">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className={cn(
                            'truncate text-white font-semibold text-sm sm:text-base line-clamp-1',
                            isCurrent && 'text-white'
                          )}>
                            <span className="sm:hidden text-slate-400 mr-1">{ep.episode_number}.</span>
                            {ep.name}
                          </h3>
                          {epRuntime && (
                            <span className="text-xs sm:text-sm text-slate-400 font-medium flex-shrink-0 ml-2 sm:ml-4">
                              {epRuntime}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 sm:mt-1.5 line-clamp-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
                          {ep.overview || 'Episode description unavailable.'}
                        </p>
                      </div>
                    </button>
                  </div>
                  );
                })}
              </div>
              )}
            </section>
          )}
        {activeTab === 'more' && (
          <section>
            {recommended.length === 0 ? (
              <p className="text-sm text-slate-400 py-6">No similar titles available.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {recommended.map((item) => (
                  <MediaCard key={`${item.media_type}-${item.id}`} {...item} />
                ))}
              </div>
            )}
          </section>
        )}
        {activeTab === 'trailers' && (
          <section>
            {trailers.length === 0 ? (
              <p className="text-sm text-slate-400 py-6">No trailers available for this title.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {trailers.map((video) => (
                  <div
                    key={video.id}
                    className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-white/[0.02] border border-white/[0.08] cursor-pointer hover:border-white/[0.2] transition-colors"
                    onClick={() => {
                      window.open(`https://www.youtube.com/watch?v=${video.key}`, '_blank');
                    }}
                  >
                    <img
                      src={`https://img.youtube.com/vi/${video.key}/maxresdefault.jpg`}
                      alt={video.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-sm font-bold text-white line-clamp-2">{video.name}</h3>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black shadow-xl">
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
