import { NextRequest, NextResponse } from 'next/server';
import { isTitleBlocked } from '@/lib/server-blocklist';
import { BLOCKLISTED_MOVIE_IDS } from '@/lib/tmdb';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface Server {
  id: string;
  name: string;
  build: (ctx: {
    type: 'movie' | 'tv';
    tmdbId: number;
    season: number;
    episode: number;
  }) => string;
}

const SERVERS: Server[] = [
  {
    id: 'vidrift',
    name: 'Server 1',
    build: ({ type, tmdbId, season, episode }) =>
      type === 'tv'
        ? `https://embed.vidrift.net/embed/tv/${tmdbId}/${season}/${episode}`
        : `https://embed.vidrift.net/embed/movie/${tmdbId}`,
  },
  {
    id: 'bingeapi',
    name: 'Server 2',
    build: ({ type, tmdbId, season, episode }) =>
      type === 'tv'
        ? `https://embed.vidrift.net/embed/tv/${tmdbId}/${season}/${episode}?download=1`
        : `https://embed.vidrift.net/embed/movie/${tmdbId}?download=1`,
  },
  {
    id: 'cinezo',
    name: 'Server 3',
    build: ({ type, tmdbId, season, episode }) =>
      type === 'tv'
        ? `https://player.cinezo.live/embed/tv/${tmdbId}/${season}/${episode}?autoplay=true&poster=true&chromecast=true&servericon=true&setting=true&pip=true&download=true&font=Roboto&fontcolor=6f63ff&fontsize=20&opacity=0.5&primarycolor=e8b86d&secondarycolor=0a0a12&iconcolor=ffffff`
        : `https://player.cinezo.live/embed/movie/${tmdbId}?autoplay=true&poster=true&chromecast=true&servericon=true&setting=true&pip=true&download=true&font=Roboto&fontcolor=6f63ff&fontsize=20&opacity=0.5&primarycolor=e8b86d&secondarycolor=0a0a12&iconcolor=ffffff`,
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

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const typeParam = searchParams.get('type') === 'tv' ? 'tv' : 'movie';
  const idParam = parseInt(searchParams.get('id') || '', 10);
  const serverParam = searchParams.get('server') || 'vidrift';
  const season = parseInt(searchParams.get('season') || '1', 10);
  const episode = parseInt(searchParams.get('episode') || '1', 10);

  if (!idParam || isNaN(idParam)) {
    return NextResponse.json(
      { success: false, error: 'Valid tmdb id is required.', iframeSrc: null },
      { status: 400 }
    );
  }

  // 1. Check static blocklist
  if (BLOCKLISTED_MOVIE_IDS.includes(idParam)) {
    return NextResponse.json(
      {
        success: false,
        error: 'Forbidden: This title is blocked by the administrator.',
        iframeSrc: null,
        is_blocked: true,
        status: 'hidden',
      },
      {
        status: 403,
        headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
      }
    );
  }

  // 2. Check dynamic database blocklist
  const blockedInDb = await isTitleBlocked(idParam, typeParam);
  if (blockedInDb) {
    return NextResponse.json(
      {
        success: false,
        error: 'Forbidden: This title is blocked by the administrator.',
        iframeSrc: null,
        is_blocked: true,
        status: 'hidden',
      },
      {
        status: 403,
        headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
      }
    );
  }

  // 3. Resolve iframe embed source URL
  const selectedServer = SERVERS.find((s) => s.id === serverParam) || SERVERS[0];
  const iframeSrc = selectedServer.build({
    type: typeParam,
    tmdbId: idParam,
    season,
    episode,
  });

  return NextResponse.json(
    {
      success: true,
      tmdbId: idParam,
      type: typeParam,
      server: selectedServer.id,
      iframeSrc,
      is_blocked: false,
      status: 'visible',
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}
