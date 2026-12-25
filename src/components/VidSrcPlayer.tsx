'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import {
  Loader2,
  Minimize2,
  ArrowLeft,
  RotateCcw,
  AlertCircle,
  AlertTriangle,
  Play,
  Star,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBlockedMovieIds } from '@/lib/blocklist-client';

interface VidSrcPlayerProps {
  type: 'movie' | 'tv';
  tmdbId: number;
  imdbId?: string | null;
  season?: number;
  episode?: number;
  title?: string;
  releaseYear?: string;
  voteAverage?: number;
  backdropUrl?: string;
  isPlaying?: boolean;
  onPlay?: () => void;
  onServerSelect?: (serverId: string) => void;
  onNextEpisode?: () => void;
  hasNextEpisode?: boolean;
}

interface StreamServer {
  id: string;
  name: string;
  badge?: string;
  build: (ctx: {
    type: 'movie' | 'tv';
    tmdbId: number;
    imdbId?: string | null;
    season: number;
    episode: number;
    title?: string;
  }) => string;
}

const BLOCKLISTED_MOVIE_IDS = new Set([64689, 5038]);

const SERVERS: StreamServer[] = [
  {
    id: 'bingeapi',
    name: 'Server 1',
    build: ({ type, tmdbId, season, episode }) =>
      type === 'tv'
        ? `https://bingeapi.st/embed/tv/${tmdbId}/${season}/${episode}`
        : `https://bingeapi.st/embed/movie/${tmdbId}`,
  },
  {
    id: 'cinezo',
    name: 'Server 2',
    build: ({ type, tmdbId, season, episode }) =>
      type === 'tv'
        ? `https://player.cinezo.live/embed/tv/${tmdbId}/${season}/${episode}?autoplay=true&poster=true&chromecast=true&servericon=true&setting=true&pip=true&download=true&font=Roboto&fontcolor=6f63ff&fontsize=20&opacity=0.5&primarycolor=e8b86d&secondarycolor=0a0a12&iconcolor=ffffff`
        : `https://player.cinezo.live/embed/movie/${tmdbId}?autoplay=true&poster=true&chromecast=true&servericon=true&setting=true&pip=true&download=true&font=Roboto&fontcolor=6f63ff&fontsize=20&opacity=0.5&primarycolor=e8b86d&secondarycolor=0a0a12&iconcolor=ffffff`,
  },
  {
    id: 'vidrift',
    name: 'Server 3',
    build: ({ type, tmdbId, season, episode, title }) => {
      const params = new URLSearchParams();
      if (title) params.set('title', title);
      params.set('download', '1');
      return type === 'tv'
        ? `https://embed.vidrift.net/embed/tv/${tmdbId}/${season}/${episode}?${params.toString()}`
        : `https://embed.vidrift.net/embed/movie/${tmdbId}?${params.toString()}`;
    },
  },
  {
    id: 'vidora',
    name: 'Server 4',
    build: ({ type, tmdbId, season, episode }) =>
      type === 'tv'
        ? `https://vidora.ac/tv/${tmdbId}/${season}/${episode}?primaryColor=d9dde2&secondaryColor=464b52&iconColor=eceef1&title=true&poster=true&autoplay=true&nextbutton=true`
        : `https://vidora.ac/movie/${tmdbId}?primaryColor=d9dde2&secondaryColor=464b52&iconColor=eceef1&title=true&poster=true&autoplay=true&nextbutton=true`,
  },
  {
    id: 'nxsha',
    name: 'Server 5',
    build: ({ type, tmdbId, season, episode }) =>
      type === 'tv'
        ? `https://nxsha.space/embed/tv/${tmdbId}/${season}/${episode}?server=Citadel`
        : `https://nxsha.space/embed/movie/${tmdbId}?server=Citadel`,
  },
  {
    id: 'cinesrc',
    name: 'Server 6',
    build: ({ type, tmdbId, season, episode }) =>
      type === 'tv'
        ? `https://cinesrc.st/embed/tv/${tmdbId}?s=${season}&e=${episode}`
        : `https://cinesrc.st/embed/movie/${tmdbId}`,
  },
];

export function VidSrcPlayer({
  type,
  tmdbId,
  imdbId,
  season = 1,
  episode = 1,
  title,
  releaseYear,
  voteAverage = 0,
  backdropUrl,
  isPlaying: playingProp = false,
  onPlay,
  onServerSelect,
  onNextEpisode,
  hasNextEpisode,
}: VidSrcPlayerProps) {
  const firestoreBlockedIds = useBlockedMovieIds();
  const isTitleBlocked = BLOCKLISTED_MOVIE_IDS.has(tmdbId) || firestoreBlockedIds.includes(tmdbId);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [selectedServerId, setSelectedServerId] = useState('bingeapi');
  const [isExpanded, setIsExpanded] = useState(false);

  const isPlaying = playingProp;
  const [playPulse, setPlayPulse] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const loadedRef = useRef(false);

  const selectedServer = SERVERS.find((s) => s.id === selectedServerId) ?? SERVERS[0];
  const src =
    isPlaying && !isTitleBlocked
      ? selectedServer.build({ type, tmdbId, imdbId, season, episode, title })
      : null;

  const handlePlay = useCallback(() => {
    onPlay?.();
  }, [onPlay]);

  useEffect(() => {
    if (isPlaying) {
      setPlayPulse(true);
      setTimeout(() => setPlayPulse(false), 600);
    }
  }, [isPlaying]);

  const handleSelectServer = useCallback((id: string) => {
    onServerSelect?.(id);
    setSelectedServerId(id);
    loadedRef.current = false;
    setIsLoading(true);
    setError(null);
    setReloadNonce((n) => n + 1);
    // Fallback: hide spinner if iframe doesn't fire onLoad within 8s
    setTimeout(() => {
      if (!loadedRef.current) {
        setIsLoading(false);
      }
    }, 8000);
  }, []);

  const handleReload = useCallback(() => {
    loadedRef.current = false;
    setIsLoading(true);
    setError(null);
    setReloadNonce((n) => n + 1);
    // Fallback: hide spinner if iframe doesn't fire onLoad within 8s
    setTimeout(() => {
      if (!loadedRef.current) {
        setIsLoading(false);
      }
    }, 8000);
  }, []);

  const handleIframeLoad = () => {
    loadedRef.current = true;
    setIsLoading(false);
    setError(null);
  };

  const handleIframeError = () => {
    loadedRef.current = true;
    setIsLoading(false);
    setError('Playback interrupted. Switching to an alternative server is recommended.');
  };

  const closeExpanded = useCallback(() => setIsExpanded(false), []);

  useEffect(() => {
    if (isPlaying && !isTitleBlocked) {
      setReloadNonce((n) => n + 1);
    }
  }, [isPlaying, season, episode, isTitleBlocked]);

  useEffect(() => {
    if (isExpanded) {
      history.pushState({ expanded: true }, '');
    }
    const handlePopState = () => {
      if (isExpanded) setIsExpanded(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isExpanded]);

  const playerClasses = cn(
    'relative w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-[#050507]',
    'shadow-[0_24px_70px_rgba(0,0,0,0.85)]',
  );

  const serverButtonClasses = (active: boolean) =>
    cn(
      'flex items-center gap-1.5 shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap',
      active
        ? 'bg-white text-[#06060a] shadow-[0_4px_16px_rgba(255,255,255,0.2)]'
        : 'border border-white/[0.09] bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] hover:text-white hover:border-white/20'
    );

  return (
    <div id="video-player" className="relative w-full min-w-0 space-y-4">
      {/* THEATER MODE */}
      {isExpanded && isPlaying && !isTitleBlocked && (
        <div className="fixed inset-0 z-[100] h-[100dvh] w-[100vw] overflow-hidden bg-black flex flex-col justify-between">
          <div className="relative z-30 flex items-center justify-between bg-gradient-to-b from-black/90 via-black/50 to-transparent px-6 py-5">
            <div className="flex items-center gap-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeExpanded();
                }}
                className="nf-focus flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 active:scale-95"
                aria-label="Exit theater mode"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <p className="text-sm font-bold text-white drop-shadow">{title}</p>
                {type === 'tv' && (
                  <p className="text-xs font-medium text-slate-300">
                    Season {season} · Episode {episode}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleReload}
                className="nf-focus flex h-9 items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3.5 text-xs font-semibold text-slate-200 backdrop-blur-md hover:bg-black/90 hover:text-white"
                title="Reload Stream"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reload</span>
              </button>
              <button
                onClick={closeExpanded}
                className="nf-focus flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-slate-200 backdrop-blur-md hover:bg-black/90 hover:text-white"
                title="Exit Fullscreen"
              >
                <Minimize2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="relative flex-1 w-full h-full">
            {src && (
              <iframe
                key={reloadNonce}
                ref={iframeRef}
                src={src}
                title={title || 'Stream Player'}
                className="absolute inset-0 h-full w-full border-0"
                loading="eager"
                referrerPolicy="no-referrer"
                {...(selectedServerId === 'vidrift' ? {} : { sandbox: 'allow-scripts allow-same-origin allow-forms allow-presentation allow-pointer-lock' })}
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                allowFullScreen
                onLoad={handleIframeLoad}
                onError={handleIframeError}
              />
            )}
          </div>
        </div>
      )}

      {/* PLAYER CONTAINER (16:9) */}
      <div className={playerClasses}>
        <div
          ref={playerContainerRef}
          className="relative w-full aspect-[16/9]"
          role="region"
          aria-label={`${title || 'Video'} streaming player`}
        >
          {isTitleBlocked && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/95">
              <div className="flex flex-col items-center gap-3 p-6 text-center">
                <AlertCircle className="h-10 w-10 text-white" />
                <p className="text-sm font-semibold text-slate-300">This title is currently restricted.</p>
              </div>
            </div>
          )}

          {!isPlaying && !isTitleBlocked && (
            <div className="group absolute inset-0 z-10 bg-[#08080c]">
              {backdropUrl && (
                <img
                  src={backdropUrl}
                  alt=""
                  className="h-full w-full scale-100 object-cover object-center opacity-80 transition-transform duration-[12000ms] group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-[#08080c]/80 via-[#08080c]/20 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08080c]/90 via-transparent to-black/20" />
              <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-5 sm:p-7 md:p-9">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md sm:text-[11px]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#e50914] shadow-[0_0_10px_rgba(229,9,20,0.9)]" />
                    {type === 'tv' ? 'TV Series' : 'Featured Movie'}
                  </span>
                  {type === 'tv' && (
                    <span className="rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-[10px] font-semibold text-slate-200 backdrop-blur-md sm:text-[11px]">
                      S{String(season).padStart(2, '0')} · E{String(episode).padStart(2, '0')}
                    </span>
                  )}
                </div>

                <div className="max-w-[min(78%,42rem)]">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-red-300 sm:text-xs">
                    Now streaming
                  </p>
                  <h2 className="line-clamp-2 text-balance text-2xl font-black leading-[1.05] tracking-tight text-white drop-shadow-[0_3px_18px_rgba(0,0,0,0.75)] sm:text-4xl md:text-5xl">
                    {title || 'Featured Title'}
                  </h2>
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-slate-200 sm:text-sm">
                    {releaseYear && <span>{releaseYear}</span>}
                    {releaseYear && voteAverage > 0 && (
                      <span className="h-1 w-1 rounded-full bg-white/40" />
                    )}
                    {voteAverage > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {voteAverage.toFixed(1)}
                      </span>
                    )}
                    <span className="h-1 w-1 rounded-full bg-white/40" />
                    <span className="uppercase tracking-[0.12em] text-slate-300">HD stream</span>
                  </div>
                </div>
              </div>
              <button
                onClick={handlePlay}
                type="button"
                className="nf-focus absolute inset-0 z-20 flex items-center justify-center"
                aria-label={title ? `Play ${title}` : 'Play stream'}
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/80 bg-white text-black shadow-[0_12px_40px_rgba(0,0,0,0.45)] transition-all duration-300 group-hover:scale-110 group-hover:border-red-400 group-hover:bg-[#e50914] group-hover:text-white sm:h-20 sm:w-20">
                  <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" aria-hidden="true" />
                </div>
              </button>
            </div>
          )}

          {playPulse && !isTitleBlocked && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/[0.4]">
              <div className="relative flex items-center justify-center">
                <div className="absolute h-24 w-24 rounded-full border-2 border-white animate-ping" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white text-black shadow-2xl">
                  <Play className="ml-1 h-8 w-8 fill-current" />
                </div>
              </div>
            </div>
          )}

          {isPlaying && !isTitleBlocked && error && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/95">
              <div className="flex max-w-md flex-col items-center gap-3 p-6 text-center">
                <AlertCircle className="h-8 w-8 text-white" />
                <p className="text-sm text-slate-200">{error}</p>
                <button
                  onClick={() =>
                    handleSelectServer(selectedServerId === 'vidrift' ? 'bingeapi' : 'vidrift')
                  }
                  className="nf-focus inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-black hover:bg-white/[0.1] transition-colors cursor-pointer"
                >
                  Switch to Backup Server
                </button>
              </div>
            </div>
          )}

          {isPlaying && !isTitleBlocked && src && (
            <iframe
              key={reloadNonce}
              ref={iframeRef}
              src={src}
              title={title || 'Stream Player'}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
              loading="eager"
              referrerPolicy="no-referrer"
              {...(selectedServerId === 'vidrift' ? {} : { sandbox: 'allow-scripts allow-same-origin allow-forms allow-presentation allow-pointer-lock' })}
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              onLoad={handleIframeLoad}
              onError={handleIframeError}
            />
          )}
        </div>
      </div>

      {/* SERVER SWITCHER BAR (directly under player) */}
      <div className="mt-3 rounded-2xl border border-white/[0.08] bg-[#0b0c12]/90 p-3.5 backdrop-blur-md sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]" aria-hidden="true" />
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Select Server
            </span>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5 sm:pb-0">
            {SERVERS.map((server, index) => {
              const active = server.id === selectedServerId;
              const multiLang = index >= 1 && index <= 4;
              return (
                <button
                  key={server.id}
                  type="button"
                  onClick={() => handleSelectServer(server.id)}
                  className={serverButtonClasses(active)}
                >
                  <span>{server.name}</span>
                  {multiLang && (
                    <span
                      className={cn(
                        'rounded px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide',
                        active
                          ? 'bg-sky-600/15 text-sky-700'
                          : 'bg-sky-500/15 text-sky-300'
                      )}
                    >
                      multi
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-3 flex items-center gap-2 rounded-xl border border-amber-400/15 bg-amber-500/[0.06] px-3 py-2 text-[12px] leading-relaxed text-amber-200/85">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
          <span>
            A server not working? Pick another one above — each is a separate
            provider, so if one is down or buffering, the next usually plays
            instantly.
          </span>
        </p>
      </div>
    </div>
  );
}
