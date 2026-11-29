import type { TMDBDetails } from '@/lib/tmdb';

const BASE_URL = 'https://filmflix.cc';

interface JsonLdProps {
  type: 'movie' | 'tv';
  tmdbId: number;
  details: TMDBDetails;
}

export function TitleJsonLd({ type, tmdbId, details }: JsonLdProps) {
  const title = details.title || details.name || 'Untitled';
  const year = details.release_date?.slice(0, 4) || details.first_air_date?.slice(0, 4) || '';
  const image = details.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${details.backdrop_path}`
    : details.poster_path
      ? `https://image.tmdb.org/t/p/w500${details.poster_path}`
      : undefined;
  const url = `${BASE_URL}/watch/${type}/${tmdbId}`;

  const rating =
    details.vote_average && details.vote_count > 0
      ? {
          '@type': 'AggregateRating',
          ratingValue: details.vote_average.toFixed(1),
          ratingCount: details.vote_count,
          bestRating: 10,
          worstRating: 0,
        }
      : undefined;

  const data =
    type === 'movie'
      ? {
          '@context': 'https://schema.org',
          '@type': 'Movie',
          name: title,
          url,
          image,
          description: details.overview || undefined,
          datePublished: details.release_date || undefined,
          genre: details.genres?.map((g) => g.name),
          aggregateRating: rating,
          ...(details.runtime ? { duration: `PT${details.runtime}M` } : {}),
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'TVSeries',
          name: title,
          url,
          image,
          description: details.overview || undefined,
          datePublished: details.first_air_date || undefined,
          genre: details.genres?.map((g) => g.name),
          aggregateRating: rating,
          ...(details.number_of_seasons
            ? { numberOfSeasons: details.number_of_seasons }
            : {}),
        };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function BreadcrumbJsonLd({ type, tmdbId, details }: JsonLdProps) {
  const title = details.title || details.name || 'Untitled';
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: type === 'movie' ? 'Movies' : 'TV Series',
        item: `${BASE_URL}/${type === 'movie' ? 'movies' : 'tv'}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: title,
        item: `${BASE_URL}/watch/${type}/${tmdbId}`,
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}