import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getMovieDetails, getTVDetails, TMDBDetails, BLOCKLISTED_MOVIE_IDS } from '@/lib/tmdb';
import { WatchPageClient } from './WatchPageClient';
import { TitleJsonLd, BreadcrumbJsonLd } from '@/components/JsonLd';
import { getBlockedMovieIdsServer } from '@/lib/server-blocklist';

export const revalidate = 300;

interface WatchPageProps {
  params: Promise<{ type: string; id: string }>;
}

export async function generateMetadata({ params }: WatchPageProps): Promise<Metadata> {
  const { type, id } = await params;
  const tmdbId = parseInt(id, 10);

  if (isNaN(tmdbId) || BLOCKLISTED_MOVIE_IDS.includes(tmdbId)) {
    return { title: 'Not Found', description: 'This title is not available.' };
  }

  try {
    const [blockedIds, details] = await Promise.all([
      getBlockedMovieIdsServer(),
      type === 'movie' ? getMovieDetails(tmdbId) : getTVDetails(tmdbId),
    ]);

    if (blockedIds.includes(tmdbId)) {
      return { title: 'Not Found', description: 'This title is not available.' };
    }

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

export default async function WatchPage({ params }: WatchPageProps) {
  const { type, id } = await params;
  const tmdbId = parseInt(id, 10);

  if (!['movie', 'tv'].includes(type) || isNaN(tmdbId)) {
    notFound();
  }

  // Check static blocklist
  if (BLOCKLISTED_MOVIE_IDS.includes(tmdbId)) {
    notFound();
  }

  try {
    const [blockedIds, details] = await Promise.all([
      getBlockedMovieIdsServer(),
      type === 'movie' ? getMovieDetails(tmdbId) : getTVDetails(tmdbId),
    ]);

    if (blockedIds.includes(tmdbId) || !details) {
      notFound();
    }

    return (
      <>
        <TitleJsonLd type={type as 'movie' | 'tv'} tmdbId={tmdbId} details={details} />
        <BreadcrumbJsonLd type={type as 'movie' | 'tv'} tmdbId={tmdbId} details={details} />
        <WatchPageClient
          type={type as 'movie' | 'tv'}
          tmdbId={tmdbId}
          details={details}
        />
      </>
    );
  } catch {
    notFound();
  }
}