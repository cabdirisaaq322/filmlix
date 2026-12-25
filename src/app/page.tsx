import { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { HeroCarouselSkeleton } from '@/components/HeroCarousel';
import { MediaRow } from '@/components/MediaRow';
import { ContinueWatchingRow } from '@/components/ContinueWatching';
import { Top10Rankings } from '@/components/Top10Rankings';
import { CarouselRow } from '@/components/CarouselRow';
import { SnowParticles } from '@/components/SnowParticles';
import { ScrollToTop } from '@/components/ScrollToTop';
import { StringLightBorder } from '@/components/StringLightBorder';
import { AmbientGlow } from '@/components/AmbientGlow';
import {
  MOCK_MOVIES,
  MOCK_TV_SHOWS,
  PROVIDERS,
} from '@/lib/mock';
import {
  isTMDBConfigured,
  getTrendingAll,
  getPopularMovies,
  getPopularTVShows,
  getTopRatedMovies,
  getTopRatedTVShows,
  getUpcomingMovies,
  getNowPlayingMovies,
  getAiringTodayTVShows,
  getTop10Rankings,
  MOVIE_GENRES,
  TV_GENRES,
  toMediaItems,
  getBackdropUrl,
  getPosterUrl,
} from '@/lib/tmdb';
import { Compass, AlertTriangle, Film, Tv, Star, Play, Info } from 'lucide-react';

export const metadata: Metadata = {
  title: 'FilmFlix - Watch Movies & TV Series Free Online',
  description:
    'Stream movies and TV series in HD. Discover trending titles, top charts, and new releases on FilmFlix.',
  alternates: {
    canonical: '/',
  },
};

async function settled<T>(promise: Promise<T>): Promise<T | null> {
  try { return await promise; } catch { return null; }
}

function providerSwitcher() {
  return (
    <select className="nf-focus appearance-none rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition-colors hover:border-white/25 hover:bg-white/[0.1] hover:text-white cursor-pointer">
      {PROVIDERS.map((p: { id: string; name: string }) => (
        <option key={p.id} value={p.id} className="bg-[#0b0c14] text-white">
          {p.name}
        </option>
      ))}
    </select>
  );
}

async function FeaturedContent() {
  const trending = await settled(getTrendingAll());
  const item = trending?.[0];
  if (!item) return null;
  const title = 'title' in item ? item.title : item.name;
  const overview = item.overview;
  const backdrop = item.backdrop_path ? getBackdropUrl(item.backdrop_path, 'w1280') : '';
  const poster = item.poster_path ? getPosterUrl(item.poster_path, 'w500') : '';
  const vote = item.vote_average || 0;
  const year = ('release_date' in item ? item.release_date : item.first_air_date)?.slice(0, 4);
  const isSeries = item.media_type === 'tv';
  const watchHref = `/watch/${isSeries ? 'tv' : 'movie'}/${item.id}?mode=watch`;
  const infoHref = `/watch/${isSeries ? 'tv' : 'movie'}/${item.id}?mode=info`;

  return (
    <>
      <section className="relative w-full overflow-hidden rounded-3xl bg-[#0b0c0f] border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
        <div className="relative h-[560px] w-full rounded-3xl overflow-hidden bg-gradient-to-b from-[#0b0c0f] to-transparent">
          {backdrop && (
            <img src={backdrop} alt={title} className="absolute inset-0 w-full h-full object-cover opacity-55" />
          )}
          {poster && (
            <img src={poster} alt={title} className="absolute left-8 bottom-8 w-[210px] h-[315px] object-cover rounded-xl border border-white/20 shadow-lg" />
          )}
          <div className="relative z-10 pt-14 sm:pt-24 px-6 sm:px-10 pb-12 pl-44 sm:pl-64">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e50914]" /> Featured
            </span>
            <span className="ml-3 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-200 backdrop-blur-sm">
              {isSeries ? <Tv className="h-3 w-3" /> : <Film className="h-3 w-3" />}
              {isSeries ? 'Series' : 'Movie'}
            </span>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)] sm:text-6xl lg:text-[72px] line-clamp-2 leading-[1.05]">
              {title}
            </h1>
            {year && vote > 0 && (
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-200 sm:text-sm">
                <span>{year}</span>
                <span className="h-1 w-1 rounded-full bg-white/40" aria-hidden="true" />
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/25 bg-amber-500/20 px-2 py-0.5 text-amber-300">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                  {vote.toFixed(1)}
                </span>
                <span className="rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/90">
                  HD
                </span>
              </div>
            )}
            {overview && (
              <p className="mt-6 max-w-xl line-clamp-3 text-slate-300/90 leading-relaxed sm:text-lg">{overview}</p>
            )}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href={watchHref}
                className="nf-focus inline-flex items-center justify-center gap-2 rounded-full bg-[#e50914] px-6 py-3 text-sm font-bold text-white shadow-[0_6px_20px_rgba(229,9,20,0.4)] transition-transform hover:scale-[1.03] hover:bg-[#ff1f2d] active:scale-95 cursor-pointer"
              >
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                <span>Watch Now</span>
              </Link>
              <Link
                href={infoHref}
                className="nf-focus inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-black/60 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/45 hover:bg-white/15 active:scale-95 cursor-pointer"
              >
                <Info className="h-5 w-5" aria-hidden="true" />
                <span>Details</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Slide movies */}
      <MediaRow title="Trending Now" items={toMediaItems(trending.slice(1, 10), 'movie')} href="/trending" />
    </>
  );
}

async function TopRankingsContent() {
  const items = await settled(getTop10Rankings('today', 'all'));
  return <Top10Rankings initialItems={items || []} />;
}
async function TrendingContent() {
  const items = await settled(getTrendingAll());
  return <MediaRow title="Trending Now" items={toMediaItems(items, 'movie')} href="/trending" />;
}
async function PopularMoviesContent() {
  const items = await settled(getPopularMovies());
  return <MediaRow title="Popular Movies" items={toMediaItems(items, 'movie')} href="/movies" />;
}
async function PopularTVContent() {
  const items = await settled(getPopularTVShows());
  return <MediaRow title="Popular Series" items={toMediaItems(items, 'tv')} href="/tv" />;
}
async function TopMoviesContent() {
  const items = await settled(getTopRatedMovies());
  return <MediaRow title="Top Rated Movies" items={toMediaItems(items, 'movie')} href="/top-rated?tab=movie" />;
}
async function TopTVContent() {
  const items = await settled(getTopRatedTVShows());
  return <MediaRow title="Top Rated Series" items={toMediaItems(items, 'tv')} href="/top-rated?tab=tv" />;
}
async function NowPlayingContent() {
  const items = await settled(getNowPlayingMovies());
  return <MediaRow title="Now in Theaters" items={toMediaItems(items, 'movie')} href="/movies?sort=primary_release_date.desc" />;
}
async function UpcomingContent() {
  const items = await settled(getUpcomingMovies());
  return <MediaRow title="Coming Soon" items={toMediaItems(items, 'movie')} href="/movies?sort=primary_release_date.desc" />;
}
async function AiringTodayContent() {
  const items = await settled(getAiringTodayTVShows());
  return <MediaRow title="Airing Today" items={toMediaItems(items, 'tv')} href="/tv" />;
}

function TopRankingsSkeleton() {
  return (
    <section className="nf-row-pad mb-12 py-2" aria-label="Top 10 loading">
      <div className="mb-4 h-7 w-48 animate-pulse rounded-lg bg-white/[0.06]" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-60 w-36 shrink-0 animate-pulse rounded-xl bg-white/[0.06]" />
        ))}
      </div>
    </section>
  );
}

function HomeSetupNotice() {
  return (
    <div className="nf-row-pad pt-28">
      <div className="mx-auto max-w-3xl rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-amber-200 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-6 w-6 text-amber-400 shrink-0" />
          <div>
            <h2 className="text-base font-bold text-amber-100">Setup Required: TMDB API Key</h2>
            <p className="mt-1 text-sm text-amber-200/80">
              Add <code className="rounded bg-black/40 px-2 py-0.5 font-mono text-xs text-amber-300">NEXT_PUBLIC_TMDB_API_KEY</code> to your environment and restart the server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const configured = isTMDBConfigured();
  const genreSlugs = Array.from(new Set([...MOVIE_GENRES, ...TV_GENRES].map((g) => g.slug)));

  return (
    <div className="bg-[#050505] pb-20 relative overflow-hidden">
      {/* Snow particles (full page) */}
      <SnowParticles count={45} />

      {/* String-light border accent below nav */}
      <div className="absolute top-[68px] left-0 right-0 z-10 pointer-events-none">
        <StringLightBorder position="top" color="rgba(255, 255, 255, 0.25)" />
      </div>

      <h1 className="sr-only">FilmFlix - Watch Movies &amp; TV Series Free Online in HD</h1>
      {!configured && <HomeSetupNotice />}

      {configured && (
        <div className="-mt-[54px] md:-mt-[68px]">
          <Suspense fallback={<HeroCarouselSkeleton />}>
            <FeaturedContent />
          </Suspense>
        </div>
      )}

      <div className="relative z-10 mt-4 space-y-8 lg:space-y-12">
        <ContinueWatchingRow />

        {configured && (
          <Suspense fallback={<TopRankingsSkeleton />}>
            <TopRankingsContent />
          </Suspense>
        )}

        {/* New carousels with ambient glows */}
        <div className="relative">
          <AmbientGlow color="rgba(160, 40, 30, 0.2)" className="top-0 left-1/2 -translate-x-1/2 w-[60%] h-[400px]" />
          <CarouselRow
            title="Trending Movies"
            items={MOCK_MOVIES.map((item) => ({
  id: item.id,
  title: item.title,
  name: item.name,
  poster_path: item.poster_path,
  vote_average: item.vote_average,
  release_date: item.release_date,
  first_air_date: item.first_air_date,
  media_type: item.media_type,
}))}
            href="/movies"
          />
        </div>

        <div className="relative">
          <AmbientGlow color="rgba(30, 60, 120, 0.15)" className="top-0 right-1/2 -translate-x-1/2 w-[60%] h-[400px]" />
          <CarouselRow
            title="Trending Series"
            items={MOCK_TV_SHOWS.map((item) => ({
  id: item.id,
  title: item.title,
  name: item.name,
  poster_path: item.poster_path,
  vote_average: item.vote_average,
  release_date: item.release_date,
  first_air_date: item.first_air_date,
  media_type: item.media_type,
}))}
            href="/tv"
          />
        </div>

        <div className="relative">
          <CarouselRow
            title="Movies on Netflix"
            headerRight={providerSwitcher()}
            items={MOCK_MOVIES.map((item) => ({
  id: item.id,
  title: item.title,
  name: item.name,
  poster_path: item.poster_path,
  vote_average: item.vote_average,
  release_date: item.release_date,
  first_air_date: item.first_air_date,
  media_type: item.media_type,
}))}
            href="/movies"
          />
        </div>

        <div className="relative">
          <CarouselRow
            title="TV Series on Netflix"
            headerRight={providerSwitcher()}
            items={MOCK_TV_SHOWS.map((item) => ({
  id: item.id,
  title: item.title,
  name: item.name,
  poster_path: item.poster_path,
  vote_average: item.vote_average,
  release_date: item.release_date,
  first_air_date: item.first_air_date,
  media_type: item.media_type,
}))}
            href="/tv"
          />
        </div>

        <div className="relative mb-20">
          <AmbientGlow color="rgba(160, 40, 30, 0.3)" className="top-0 left-0 w-full h-[400px]" />
          <CarouselRow
            title="Award Winning Movies"
            items={MOCK_MOVIES.map((item) => ({
  id: item.id,
  title: item.title,
  name: item.name,
  poster_path: item.poster_path,
  vote_average: item.vote_average,
  release_date: item.release_date,
  first_air_date: item.first_air_date,
  media_type: item.media_type,
}))}
            href="/top-rated?tab=movie"
          />
        </div>

        {configured && (
          <Suspense fallback={<MediaRow title="Trending Now" isLoading />}><TrendingContent /></Suspense>
        )}
        {configured && (
          <Suspense fallback={<MediaRow title="Popular Movies" isLoading />}><PopularMoviesContent /></Suspense>
        )}
        {configured && (
          <Suspense fallback={<MediaRow title="Popular Series" isLoading />}><PopularTVContent /></Suspense>
        )}
        {configured && (
          <Suspense fallback={<MediaRow title="Top Rated Movies" isLoading />}><TopMoviesContent /></Suspense>
        )}
        {configured && (
          <Suspense fallback={<MediaRow title="Top Rated Series" isLoading />}><TopTVContent /></Suspense>
        )}
        {configured && (
          <Suspense fallback={<MediaRow title="Now in Theaters" isLoading />}><NowPlayingContent /></Suspense>
        )}
        {configured && (
          <Suspense fallback={<MediaRow title="Coming Soon" isLoading />}><UpcomingContent /></Suspense>
        )}
        {configured && (
          <Suspense fallback={<MediaRow title="Airing Today" isLoading />}><AiringTodayContent /></Suspense>
        )}

        {/* Explore Genres Section */}
        <section className="nf-row-pad mb-12" aria-label="Browse by genre">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.015] p-6 backdrop-blur-md md:p-8">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-500/20 bg-red-600/10 text-[#e50914]">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-[18px] font-bold tracking-tight text-white md:text-[21px]">
                  Explore by Genre
                </h2>
                <p className="text-xs text-slate-400">Browse curated collections across every mood</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {genreSlugs.map((slug) => (
                <Link
                  key={slug}
                  href={`/genre/${slug}`}
                  className="nf-focus flex items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5 text-[12.5px] font-medium text-slate-300 transition-all duration-200 hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                >
                  {slug.charAt(0).toUpperCase() + slug.slice(1)}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      <ScrollToTop />
    </div>
  );
}
