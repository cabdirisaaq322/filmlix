import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MediaGrid } from '@/components/MediaGrid';
import { BackButton } from '@/components/BackButton';
import { TMDB_BASE_URL, TMDB_API_KEY, toMediaItems, type MediaItem, BLOCKLISTED_MOVIE_IDS } from '@/lib/tmdb';
import { getBlockedMovieIdsServer } from '@/lib/server-blocklist';
import { ChevronRight } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const GENRES: { slug: string; name: string; id: number }[] = [
  { slug: 'action', name: 'Action', id: 28 },
  { slug: 'adventure', name: 'Adventure', id: 12 },
  { slug: 'animation', name: 'Animation', id: 16 },
  { slug: 'comedy', name: 'Comedy', id: 35 },
  { slug: 'crime', name: 'Crime', id: 80 },
  { slug: 'documentary', name: 'Documentary', id: 99 },
  { slug: 'drama', name: 'Drama', id: 18 },
  { slug: 'family', name: 'Family', id: 10751 },
  { slug: 'fantasy', name: 'Fantasy', id: 14 },
  { slug: 'history', name: 'History', id: 36 },
  { slug: 'horror', name: 'Horror', id: 27 },
  { slug: 'music', name: 'Music', id: 10402 },
  { slug: 'mystery', name: 'Mystery', id: 9648 },
  { slug: 'romance', name: 'Romance', id: 10749 },
  { slug: 'scifi', name: 'Sci-Fi', id: 878 },
  { slug: 'thriller', name: 'Thriller', id: 53 },
  { slug: 'war', name: 'War', id: 10752 },
  { slug: 'western', name: 'Western', id: 37 },
];

interface GenrePageProps { params: Promise<{ slug: string }>; }

export async function generateMetadata({ params }: GenrePageProps): Promise<Metadata> {
  const { slug } = await params;
  const slugStr = slug || '';
  const title = slugStr.charAt(0).toUpperCase() + slugStr.slice(1).replace(/-/g, ' ');
  return { title: `${title} Movies & Series — FilmFlix`, description: `Browse and stream ${title} movies and TV series online on FilmFlix.` };
}

interface PageResponse { results?: any[]; }

async function fetchPage(url: string): Promise<PageResponse> {
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return {};
    return (await res.json()) as PageResponse;
  } catch { return {}; }
}

async function getGenreData(genreId: number): Promise<{ movies: MediaItem[]; tv: MediaItem[] }> {
  const endpoint = `${TMDB_BASE_URL}`;
  const auth = `api_key=${TMDB_API_KEY}&language=en-US`;
  const [movies, tv] = await Promise.all([
    fetchPage(`${endpoint}/discover/movie?${auth}&with_genres=${genreId}`),
    fetchPage(`${endpoint}/discover/tv?${auth}&with_genres=${genreId}`),
  ]);
  const serverBlocked = await getBlockedMovieIdsServer().catch(() => [] as number[]);
  return {
    movies: toMediaItems(movies.results || [], 'movie').filter((item) => !BLOCKLISTED_MOVIE_IDS.includes(item.id) && !serverBlocked.includes(item.id)).slice(0, 24),
    tv: toMediaItems(tv.results || [], 'tv').filter((item) => !BLOCKLISTED_MOVIE_IDS.includes(item.id) && !serverBlocked.includes(item.id)).slice(0, 24),
  };
}

export default async function GenrePage({ params }: GenrePageProps) {
  const { slug } = await params;
  const slugStr = slug || '';
  const slugLower = slugStr.toLowerCase();
  const genre = GENRES.find((g) => g.slug === slugLower);

  if (!genre) return notFound();

  const { movies, tv } = await getGenreData(genre!.id);
  const title = genre!.name;

  return (
    <div className="bg-[#07070b] min-h-screen w-full py-10 md:py-28 pb-[calc(96px+env(safe-area-inset-bottom))] relative overflow-hidden">
      <div className="mx-4 lg:mx-12 max-w-[1680px]">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-300 backdrop-blur-md">
              <ChevronRight className="h-3 w-3 text-slate-300" />
              Genre
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs font-semibold text-slate-400">
              {movies.length + tv.length} titles
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl md:text-5xl">{title}</h1>
          <p className="text-sm text-slate-400 sm:text-base">
            Browse popular {title.toLowerCase()} feature films and television series in high definition.
          </p>
        </div>

        {/* Genre tiles grid */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {GENRES.map((g) => {
            const active = g.slug === slugLower;
            return (
              <button
                key={g.slug}
                type="button"
                className={`relative flex flex-col items-center gap-2 rounded-xl border p-3 py-2 text-center transition-all duration-200 cursor-pointer ${active
                  ? 'border-white/40 bg-white/[0.08] text-white shadow-[0_0_12px_rgba(255,255,255,0.08)]'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <span className="text-sm font-semibold">{g.name}</span>
                <span className="text-[10px] text-slate-500">{g.id}</span>
              </button>
            );
          })}
        </div>

        {/* Filtered results */}
        <div className="mt-12 space-y-12">
          {movies.length > 0 && (
            <MediaGrid title={`Popular ${title} Movies`} items={movies} />
          )}
          {tv.length > 0 && (
            <MediaGrid title={`Popular ${title} Series`} items={tv} />
          )}
          {movies.length === 0 && tv.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] py-24 text-center backdrop-blur-md">
              <p className="text-lg font-bold text-white">No titles found for {title}</p>
              <p className="mt-1 text-sm text-slate-400">Try browsing a different genre.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
