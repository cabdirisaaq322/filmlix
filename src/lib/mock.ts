/**
 * Mock data for the streaming discovery app UI.
 * All images use placeholder.co so the UI renders without any API key or scraping.
 * Poster paths are placeholder URLs; backdrops/stills are solid-color placeholders.
 */

export interface MockProvider {
  id: string;
  name: string;
  logo: string; // placeholder URL
  accent: string; // tailwind color class
}

export const PROVIDERS: MockProvider[] = [
  {
    id: 'netflix',
    name: 'Netflix',
    logo: 'https://placehold.co/32x32/e50914/ffffff?text=N',
    accent: 'bg-red-600',
  },
  {
    id: 'prime',
    name: 'Prime Video',
    logo: 'https://placehold.co/32x32/00a8e1/ffffff?text=P',
    accent: 'bg-blue-600',
  },
  {
    id: 'hulu',
    name: 'Hulu',
    logo: 'https://placehold.co/32x32/1ce26f/ffffff?text=H',
    accent: 'bg-green-500',
  },
  {
    id: 'max',
    name: 'Max',
    logo: 'https://placehold.co/32x32/613ce7/ffffff?text=M',
    accent: 'bg-purple-600',
  },
];

export interface MockMediaItem {
  id: number;
  title?: string;
  name?: string;
  poster_path: string; // placeholder URL string
  backdrop_path: string; // placeholder URL string
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  media_type: 'movie' | 'tv';
  provider?: string;
  overview?: string;
  genre_ids?: number[];
}

export interface MockSeason {
  id: number;
  season_number: number;
  name: string;
  overview: string;
  air_date: string;
  episode_count: number;
  poster_path: string;
}

export interface MockEpisode {
  id: number;
  episode_number: number;
  name: string;
  overview: string;
  air_date: string;
  runtime: number;
  season_number: number;
  still_path: string;
  watched?: boolean;
}

export interface MockSeriesDetail {
  id: number;
  name: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  vote_count: number;
  first_air_date: string;
  last_air_date: string | null;
  number_of_seasons: number;
  number_of_episodes: number;
  status: 'Returning Series' | 'Ended' | 'Canceled';
  origin_country: string[];
  original_language: string;
  genres: { id: number; name: string }[];
  networks: { id: number; name: string; logo_path: string | null }[];
  production_companies: { id: number; name: string }[];
  tagline: string;
  type: 'Scripted' | 'Reality' | 'Documentary';
  // Computed UI helpers
  yearRange: string;
  tvRating: string;
  starRating: number;
  nextEpisode: string;
  upvotes: number;
  downvotes: number;
  creator: string;
}

export const MOCK_MOVIES: MockMediaItem[] = [
  {
    id: 101,
    title: 'Dune: Part Two',
    poster_path: 'https://placehold.co/342x513/1a1a2e/ffffff?text=Dune+2',
    backdrop_path: 'https://placehold.co/1280x720/2d1b1b/ffffff?text=Dune+2+Backdrop',
    vote_average: 8.4,
    release_date: '2024-03-01',
    media_type: 'movie',
    provider: 'max',
    overview: 'Follows the mythic journey of Paul Atreides as he unites with Chani and the Fremen.',
    genre_ids: [878, 12, 28],
  },
  {
    id: 102,
    title: 'Oppenheimer',
    poster_path: 'https://placehold.co/342x513/2d1b1b/ffffff?text=Oppenheimer',
    backdrop_path: 'https://placehold.co/1280x720/1a1a2e/ffffff?text=Oppenheimer+Backdrop',
    vote_average: 8.2,
    release_date: '2023-07-21',
    media_type: 'movie',
    provider: 'netflix',
    overview: 'The story of J. Robert Oppenheimer and his role in the development of the atomic bomb.',
    genre_ids: [18, 36],
  },
  {
    id: 103,
    title: 'The Matrix',
    poster_path: 'https://placehold.co/342x513/0a0a12/00ff00?text=Matrix',
    backdrop_path: 'https://placehold.co/1280x720/001a00/00ff00?text=Matrix+Backdrop',
    vote_average: 8.7,
    release_date: '1999-03-31',
    media_type: 'movie',
    provider: 'netflix',
    overview: 'A computer hacker learns reality is a simulation and joins a rebellion.',
    genre_ids: [878, 28],
  },
  {
    id: 104,
    title: 'Inception',
    poster_path: 'https://placehold.co/342x513/1a1a2e/ffffff?text=Inception',
    backdrop_path: 'https://placehold.co/1280x720/2d1b1b/ffffff?text=Inception+Backdrop',
    vote_average: 8.8,
    release_date: '2010-07-16',
    media_type: 'movie',
    provider: 'prime',
    overview: 'A thief who enters dreams to steal secrets is offered a chance at redemption.',
    genre_ids: [878, 28, 53],
  },
  {
    id: 105,
    title: 'Interstellar',
    poster_path: 'https://placehold.co/342x513/2d1b1b/ffffff?text=Interstellar',
    backdrop_path: 'https://placehold.co/1280x720/1a1a2e/ffffff?text=Interstellar+Backdrop',
    vote_average: 8.6,
    release_date: '2014-11-07',
    media_type: 'movie',
    provider: 'netflix',
    overview: 'A team of explorers travels through a wormhole to save humanity.',
    genre_ids: [878, 18],
  },
  {
    id: 106,
    title: 'The Godfather',
    poster_path: 'https://placehold.co/342x513/8b0000/ffffff?text=Godfather',
    backdrop_path: 'https://placehold.co/1280x720/4a0000/ffffff?text=Godfather+Backdrop',
    vote_average: 9.2,
    release_date: '1972-03-24',
    media_type: 'movie',
    provider: 'netflix',
    overview: 'The aging patriarch of an organized crime dynasty transfers control to his reluctant son.',
    genre_ids: [18, 80],
  },
];

export const MOCK_TV_SHOWS: MockMediaItem[] = [
  {
    id: 201,
    name: 'Breaking Bad',
    poster_path: 'https://placehold.co/342x513/1a1a1a/ffffff?text=Breaking+Bad',
    backdrop_path: 'https://placehold.co/1280x720/2d1b1b/ffffff?text=Breaking+Bad+Backdrop',
    vote_average: 9.5,
    first_air_date: '2008-01-20',
    media_type: 'tv',
    provider: 'netflix',
    overview: 'A chemistry teacher diagnosed with cancer teams up with a former student to cook meth.',
    genre_ids: [80, 18, 9648],
  },
  {
    id: 202,
    name: 'Stranger Things',
    poster_path: 'https://placehold.co/342x513/8b0000/ffffff?text=Stranger+Things',
    backdrop_path: 'https://placehold.co/1280x720/4a0000/ffffff?text=Stranger+Things+Backdrop',
    vote_average: 8.7,
    first_air_date: '2016-07-15',
    media_type: 'tv',
    provider: 'netflix',
    overview: 'When a boy vanishes, a small town uncovers a mystery involving secret experiments.',
    genre_ids: [878, 18, 9648],
  },
  {
    id: 203,
    name: 'The Crown',
    poster_path: 'https://placehold.co/342x513/1a1a2e/gold?text=The+Crown',
    backdrop_path: 'https://placehold.co/1280x720/2d1b1b/gold?text=The+Crown+Backdrop',
    vote_average: 8.6,
    first_air_date: '2016-11-04',
    media_type: 'tv',
    provider: 'netflix',
    overview: "Follows the political rivalries and romance of Queen Elizabeth II's reign.",
    genre_ids: [18, 36],
  },
  {
    id: 204,
    name: 'The Last of Us',
    poster_path: 'https://placehold.co/342x513/2d1b1b/00ff00?text=Last+of+Us',
    backdrop_path: 'https://placehold.co/1280x720/001a00/00ff00?text=Last+of+Us+Backdrop',
    vote_average: 8.9,
    first_air_date: '2023-01-15',
    media_type: 'tv',
    provider: 'max',
    overview: 'Twenty years after civilization is destroyed, a smuggler must protect a teenage girl.',
    genre_ids: [878, 18, 10759],
  },
  {
    id: 205,
    name: 'The Office (US)',
    poster_path: 'https://placehold.co/342x513/ffffff/000000?text=The+Office',
    backdrop_path: 'https://placehold.co/1280x720/ffffff/000000?text=The+Office+Backdrop',
    vote_average: 8.9,
    first_air_date: '2005-03-24',
    media_type: 'tv',
    provider: 'netflix',
    overview: 'A mockumentary on the daily lives of office employees at Dunder Mifflin.',
    genre_ids: [35],
  },
  {
    id: 206,
    name: 'Game of Thrones',
    poster_path: 'https://placehold.co/342x513/8b0000/ffffff?text=Game+of+Thrones',
    backdrop_path: 'https://placehold.co/1280x720/4a0000/ffffff?text=GoT+Backdrop',
    vote_average: 9.2,
    first_air_date: '2011-04-17',
    media_type: 'tv',
    provider: 'max',
    overview: 'Nine noble families fight for control of the mythical land of Westeros.',
    genre_ids: [18, 10765, 10759],
  },
];

export const MOCK_SERIES_DETAIL: MockSeriesDetail = {
  id: 201,
  name: 'Breaking Bad',
  tagline: 'Live life in the moment.',
  type: 'Scripted',
  overview:
    'When Walter White, a New Mexico chemistry teacher, is diagnosed with Stage III cancer and given a prognosis of only two years left to live, he becomes filled with a sense of fearlessness and an unrelenting desire to secure his family\'s financial future at any cost — including entering the dangerous world of drugs and crime.',
  poster_path: 'https://placehold.co/342x513/1a1a1a/ffffff?text=Breaking+Bad',
  backdrop_path: 'https://placehold.co/1280x720/2d1b1b/ffffff?text=Breaking+Bad+Backdrop',
  vote_average: 9.5,
  vote_count: 12540,
  first_air_date: '2008-01-20',
  last_air_date: '2013-09-29',
  number_of_seasons: 5,
  number_of_episodes: 62,
  status: 'Ended',
  origin_country: ['US'],
  original_language: 'en',
  genres: [
    { id: 80, name: 'Crime' },
    { id: 18, name: 'Drama' },
    { id: 9648, name: 'Mystery' },
  ],
  networks: [{ id: 1, name: 'AMC', logo_path: null }],
  production_companies: [{ id: 1, name: 'High Bridge Productions' }],
  yearRange: '2008–',
  tvRating: 'TV-MA',
  starRating: 9.5,
  nextEpisode: 'Ended',
  upvotes: 842000,
  downvotes: 12000,
  creator: 'Vince Gilligan',
};

export const MOCK_SEASONS: MockSeason[] = [
  {
    id: 1001,
    season_number: 1,
    name: 'Season 1',
    overview: 'Walter White begins his transformation into Heisenberg.',
    air_date: '2008-01-20',
    episode_count: 7,
    poster_path: 'https://placehold.co/342x513/1a1a1a/ffffff?text=S1',
  },
  {
    id: 1002,
    season_number: 2,
    name: 'Season 2',
    overview: 'The stakes rise as Walt and Jesse face new dangers.',
    air_date: '2009-03-08',
    episode_count: 13,
    poster_path: 'https://placehold.co/342x513/1a1a1a/ffffff?text=S2',
  },
  {
    id: 1003,
    season_number: 3,
    name: 'Season 3',
    overview: 'Walt becomes a full-time meth manufacturer.',
    air_date: '2010-03-21',
    episode_count: 13,
    poster_path: 'https://placehold.co/342x513/1a1a1a/ffffff?text=S3',
  },
  {
    id: 1004,
    season_number: 4,
    name: 'Season 4',
    overview: 'The war with Gus Fring reaches a breaking point.',
    air_date: '2011-07-17',
    episode_count: 13,
    poster_path: 'https://placehold.co/342x513/1a1a1a/ffffff?text=S4',
  },
  {
    id: 1005,
    season_number: 5,
    name: 'Season 5',
    overview: 'Walt\'s empire expands as enemies close in.',
    air_date: '2012-07-15',
    episode_count: 16,
    poster_path: 'https://placehold.co/342x513/1a1a1a/ffffff?text=S5',
  },
];

export const MOCK_EPISODES: MockEpisode[] = [
  { id: 10001, episode_number: 1, name: 'Pilot', overview: 'Walter White is diagnosed with cancer.', air_date: '2008-01-20', runtime: 58, season_number: 1, still_path: 'https://placehold.co/640x360/1a1a1a/ffffff?text=E1', watched: false },
  { id: 10002, episode_number: 2, name: "Cat's in the Bag", overview: 'Walt and Jesse deal with a body.', air_date: '2008-01-20', runtime: 48, season_number: 1, still_path: 'https://placehold.co/640x360/1a1a1a/ffffff?text=E2', watched: true },
  { id: 10003, episode_number: 3, name: '...And the Bag\'s in the River', overview: 'Disposing of evidence proves difficult.', air_date: '2008-01-27', runtime: 47, season_number: 1, still_path: 'https://placehold.co/640x360/1a1a1a/ffffff?text=E3', watched: false },
  { id: 10004, episode_number: 4, name: 'Cancer Man', overview: 'Walt tells his family about the cancer.', air_date: '2008-02-10', runtime: 48, season_number: 1, still_path: 'https://placehold.co/640x360/1a1a1a/ffffff?text=E4', watched: false },
  { id: 10005, episode_number: 5, name: 'Gray Matter', overview: 'Walt visits old friends.', air_date: '2008-02-17', runtime: 47, season_number: 1, still_path: 'https://placehold.co/640x360/1a1a1a/ffffff?text=E5', watched: false },
  { id: 10006, episode_number: 6, name: 'Crazy Handful of Nothin\'', overview: 'Walt makes his first deal.', air_date: '2008-03-02', runtime: 47, season_number: 1, still_path: 'https://placehold.co/640x360/1a1a1a/ffffff?text=E6', watched: false },
  { id: 10007, episode_number: 7, name: 'A No-Rough-Stuff-Type Deal', overview: 'The first deal goes wrong.', air_date: '2008-03-09', runtime: 48, season_number: 1, still_path: 'https://placehold.co/640x360/1a1a1a/ffffff?text=E7', watched: false },
];

export const MOCK_RECOMMENDATIONS: MockMediaItem[] = [
  {
    id: 301,
    name: 'Better Call Saul',
    poster_path: 'https://placehold.co/342x513/8b0000/ffffff?text=Better+Call+Saul',
    backdrop_path: 'https://placehold.co/1280x720/4a0000/ffffff?text=BCS+Backdrop',
    vote_average: 8.9,
    first_air_date: '2015-02-08',
    media_type: 'tv',
    provider: 'netflix',
    overview: 'The trials and tribulations of lawyer Jimmy McGill.',
    genre_ids: [80, 18],
  },
  {
    id: 302,
    name: 'Ozark',
    poster_path: 'https://placehold.co/342x513/1a1a2e/ffffff?text=Ozark',
    backdrop_path: 'https://placehold.co/1280x720/2d1b1b/ffffff?text=Ozark+Backdrop',
    vote_average: 8.5,
    first_air_date: '2017-07-21',
    media_type: 'tv',
    provider: 'netflix',
    overview: 'A financial adviser relocates his family to the Ozarks to launder money.',
    genre_ids: [80, 18, 9648],
  },
  {
    id: 303,
    name: 'Narcos',
    poster_path: 'https://placehold.co/342x513/2d1b1b/ffffff?text=Narcos',
    backdrop_path: 'https://placehold.co/1280x720/1a1a2e/ffffff?text=Narcos+Backdrop',
    vote_average: 8.8,
    first_air_date: '2015-08-28',
    media_type: 'tv',
    provider: 'netflix',
    overview: 'The story of the Medellín cartel and the DEA agents who hunt them.',
    genre_ids: [80, 18, 9648],
  },
];
