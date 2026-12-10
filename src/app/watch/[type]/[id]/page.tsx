import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getMovieDetails, getTVDetails, TMDBDetails, BLOCKLISTED_MOVIE_IDS } from '@/lib/tmdb';
import { WatchPageClient } from './WatchPageClient';
import { TitleJsonLd, BreadcrumbJsonLd } from '@/components/JsonLd';
import { getBlockedMovieIdsServer } from '@/lib/server-blocklist';

export const revalidate = 300;

interface WatchPageProps {
  params: any;
  searchParams: Promise<{ season?: string; episode?: string }>;
}

export async function generateMetadata({ params, searchParams }: WatchPageProps): Promise<Metadata> {
  const p = await params;
  const type = p?.type;
  const id = p?.id;
  const tmdbId = parseInt(id, 10);

  if (isNaN(tmdbId) || BLOCKLISTED_MOVIE_IDS.includes(tmdbId)) {
    return { title: 'Not Found', description: 'This title is not available.' };
  }

  const blockedIds = await getBlockedMovieIdsServer();
  if (blockedIds.includes(tmdbId)) {
    return { title: 'Not Found', description: 'This title is not available.' };
  }

  try {
    const details = type === 'movie' 
      ? await getMovieDetails(tmdbId)
      : await getTVDetails(tmdbId);

    const title = details.title || details.name || 'Watch';
    const year = details.release_date?.slice(0, 4) || details.first_air_date?.slice(0, 4) || '';

    return {
      title: `${title} ${year}`.trim(),
      description: details.overview || `Watch ${title} online for free in HD.`,
      alternates: {
        canonical: `/watch/${type}/${tmdbId}`,
      },
      openGraph: {
        title: `${title} ${year}`.trim(),
        description: details.overview || `Watch ${title} online for free in HD.`,
        images: details.backdrop_path 
          ? [`https://image.tmdb.org/t/p/w1280${details.backdrop_path}`]
          : [],
        type: 'video.other',
      },
      twitter: {
        card: 'summary_large_image',
        title: `${title} ${year}`.trim(),
        description: details.overview || `Watch ${title} online for free in HD.`,
        images: details.backdrop_path 
          ? [`https://image.tmdb.org/t/p/w1280${details.backdrop_path}`]
          : [],
      },
    };
  } catch {
    return {
      title: 'Watch',
      description: 'Watch online for free in HD.',
    };
  }
}

export default async function WatchPage({ params, searchParams }: WatchPageProps) {
  const p = await params;
  const type = p?.type;
  const id = p?.id;
  const sp = await searchParams;
  const season = sp?.season;
  const episode = sp?.episode;
  const tmdbId = parseInt(id, 10);

  if (!['movie', 'tv'].includes(type) || isNaN(tmdbId)) {
    notFound();
  }

  // Check static blocklist
  if (BLOCKLISTED_MOVIE_IDS.includes(tmdbId)) {
    notFound();
  }

  // Check server blocklist
  const blockedIds = await getBlockedMovieIdsServer();
  if (blockedIds.includes(tmdbId)) {
    notFound();
  }

  try {
    const details = type === 'movie' 
      ? await getMovieDetails(tmdbId)
      : await getTVDetails(tmdbId);

    if (!details) notFound();

  const parsedSeason = season ? parseInt(season, 10) : 1;
  const parsedEpisode = episode ? parseInt(episode, 10) : 1;

    return (
      <>
        <TitleJsonLd type={type as 'movie' | 'tv'} tmdbId={tmdbId} details={details} />
        <BreadcrumbJsonLd type={type as 'movie' | 'tv'} tmdbId={tmdbId} details={details} />
        <WatchPageClient
          type={type as 'movie' | 'tv'}
          tmdbId={tmdbId}
          details={details}
          initialSeason={isNaN(parsedSeason) || parsedSeason < 1 ? 1 : parsedSeason}
          initialEpisode={isNaN(parsedEpisode) || parsedEpisode < 1 ? 1 : parsedEpisode}
        />
      </>
    );
  } catch {
    notFound();
  }
}