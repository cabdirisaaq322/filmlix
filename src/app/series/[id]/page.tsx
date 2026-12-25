import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Play, Plus, Download, Star, ThumbsUp, ThumbsDown, Eye, Clock } from 'lucide-react';
import {
  MOCK_SERIES_DETAIL,
  MOCK_SEASONS,
  MOCK_EPISODES,
  MOCK_RECOMMENDATIONS,
} from '@/lib/mock';
import { MediaCard } from '@/components/MediaCard';

export const metadata: Metadata = {
  title: 'Breaking Bad - Watch Series Online',
  description: 'Stream Breaking Bad series online in HD. Watch all seasons and episodes on FilmFlix.',
};

export default function SeriesDetailPage({ }: { params: { id: string } }) {
  const series = MOCK_SERIES_DETAIL;
  const seasons = MOCK_SEASONS;
  const episodes = MOCK_EPISODES;
  const recommendations = MOCK_RECOMMENDATIONS.map((item) => ({
  id: item.id,
  title: item.title,
  name: item.name,
  poster_path: item.poster_path,
  vote_average: item.vote_average,
  release_date: item.release_date,
  first_air_date: item.first_air_date,
  media_type: item.media_type,
}));

  if (!series) notFound();

  return (
    <div className="bg-[#050505] text-white min-h-screen flex flex-col">
      {/* Snow particles layer placeholder — kept light on detail page */}
      <div className="fixed inset-0 z-[40] pointer-events-none" aria-hidden="true" />

      {/* HERO SECTION */}
      <section className="relative z-10 min-h-[70vh] w-full overflow-hidden">
        {/* Full-bleed backdrop */}
        <div className="absolute inset-0 z-0">
          <img
            src={series.backdrop_path}
            alt=""
            className="w-full h-full object-cover object-center opacity-70 transition-opacity duration-1000"
            loading="eager"
          />
          {/* Left & bottom vignette scrims */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/95 via-[#050505]/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-[#050505]/30 to-transparent" />
        </div>

        <div className="relative z-20">
          {/* Top bar: back arrow + brand */}
          <div className="nf-row-pad flex items-start justify-between gap-4 pt-6 sm:pt-8 pb-2">
            <Link
              href="/tv"
              className="nf-focus inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/50 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/[0.1] hover:text-white sm:px-4 sm:py-2.5"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Back to Shows</span>
            </Link>
            <div className="ml-auto flex items-center gap-1">
              <span className="text-[20px] font-black uppercase tracking-[-0.03em] text-white sm:text-[23px]">
                Film<span className="text-[#e50914]">Flix</span>
              </span>
            </div>
          </div>

          {/* Hero content */}
          <div className="nf-row-pad pt-4 pb-12 sm:pt-6 sm:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0">
              {/* Left: hero content (title row + metadata + synopsis + actions) */}
              <div className="lg:col-span-7 space-y-5">
                {/* Series title logo */}
                <h1 className="text-[28px] font-black tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] sm:text-[40px] lg:text-[48px] leading-[1.05] italic">
                  {series.name}
                </h1>

                {/* Genre dots */}
                <div className="flex flex-wrap items-center gap-2">
                  {series.genres.map((g) => (
                    <span
                      key={g.id}
                      className="rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-medium text-slate-300 uppercase tracking-[0.12em] backdrop-blur-sm"
                    >
                      {g.name}
                    </span>
                  ))}
                </div>

                {/* Compact metadata row */}
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-400 sm:text-sm">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {series.yearRange}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[#e50914] font-bold text-[10px] uppercase">
                    {series.tvRating}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                    {series.starRating.toFixed(1)}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold text-slate-300 backdrop-blur-sm">
                    {series.nextEpisode}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
                  <span className="flex items-center gap-1">
                    <span className="text-[#e50914]">{series.upvotes.toLocaleString()}</span>
                    <ThumbsUp className="h-3 w-3 fill-[#e50914] text-[#e50914]" aria-hidden="true" />
                  </span>
                  <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
                  <span className="flex items-center gap-1">
                    <span className="text-slate-500">{series.downvotes.toLocaleString()}</span>
                    <ThumbsDown className="h-3 w-3 text-slate-500" aria-hidden="true" />
                  </span>
                  <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
                  <span>{series.creator}</span>
                </div>

                {/* Synopsis with Read More toggle */}
                <div className="relative">
                  <p className="leading-relaxed text-slate-300/90 sm:text-sm md:text-base line-clamp-3">
                    {series.overview}
                  </p>
                  <button
                    type="button"
                    className="mt-2 inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                    aria-expanded="false"
                  >
                    Read More
                    <span aria-hidden="true">…</span>
                  </button>
                </div>

                {/* Action buttons row */}
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/watch/tv/${series.id}?season=1&episode=1&mode=watch`}
                    className="nf-focus inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-white px-8 text-sm font-black text-black shadow-[0_10px_36px_rgba(255,255,255,0.25)] transition-all hover:bg-white/95 hover:scale-[1.03] active:scale-95 cursor-pointer"
                  >
                    <Play className="h-4.5 w-4.5 fill-current" aria-hidden="true" />
                    <span>Play</span>
                  </Link>
                  <button
                    type="button"
                    className="nf-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/12 px-8 text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-white/25 hover:border-white/35 active:scale-95 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Watchlist</span>
                  </button>
                  <button
                    type="button"
                    className="nf-focus inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/12 px-8 text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-white/25 hover:border-white/35 active:scale-95 cursor-pointer"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download</span>
                  </button>
                </div>
              </div>

              {/* Right: Metadata Rail */}
              <div className="hidden lg:block lg:col-span-5 space-y-4">
                <div className="border border-white/[0.08] rounded-2xl bg-[#0d0e16]/80 p-4 shadow-lg backdrop-blur-xl">
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-slate-500 font-medium w-20">Status</span>
                      <span className="flex items-center gap-1 inline-flex items-center gap-1 rounded-full border border-green-500/30 bg-green-500/10 px-2 py-0.5 text-[10px] font-bold text-green-400 uppercase tracking-wider">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {series.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm border-t border-white/5 pt-3">
                      <span className="text-slate-500 font-medium w-20">Language</span>
                      <span>{series.original_language.toUpperCase()}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm border-t border-white/5 pt-3">
                      <span className="text-slate-500 font-medium w-20">First Aired</span>
                      <span>{new Date(series.first_air_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm border-t border-white/5 pt-3">
                      <span className="text-slate-500 font-medium w-20">Last Aired</span>
                      <span>
                        {series.last_air_date
                          ? new Date(series.last_air_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                          : '—'}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm border-t border-white/5 pt-3">
                      <span className="text-slate-500 font-medium w-20">Seasons</span>
                      <span>{series.number_of_seasons}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm border-t border-white/5 pt-3">
                      <span className="text-slate-500 font-medium w-20">Episodes</span>
                      <Link
                        href={`/watch/tv/${series.id}?season=1&episode=1&mode=info`}
                        className="flex items-center gap-1 text-emerald-400 text-xs font-semibold hover:underline"
                      >
                        View Ratings <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>

                  {/* Network logo mark */}
                  <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center gap-3">
                    <span className="text-slate-500 font-medium text-xs w-20">Network</span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/50">
                      <span className="text-[#e50914] font-black text-[14px]">AMC</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EPISODES SECTION */}
      <section className="relative z-10 nf-row-pad pb-20">
        {/* Control bar */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative flex-1">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
              Season
            </label>
            <select
              defaultValue={seasons[0].season_number}
              className="w-full appearance-none rounded-xl border border-white/[0.12] bg-[#0e0f18] py-2.5 pl-4 pr-10 text-sm font-semibold text-white transition-colors hover:border-white/25 cursor-pointer"
            >
              {seasons.map((s) => (
                <option key={s.season_number} value={s.season_number}>
                  {s.name} ({s.episode_count} Episodes)
                </option>
              ))}
            </select>
            <ChevronLeft className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden sm:flex">
              <input
                type="text"
                placeholder="Search episodes"
                className="w-48 appearance-none rounded-xl border border-white/[0.12] bg-[#0e0f18] py-2 pl-9 pr-3 text-sm text-white transition-colors focus:border-emerald-500/50 focus:outline-none"
              />
              <Eye className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" aria-hidden="true" />
            </div>

            <button
              type="button"
              className="nf-focus inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#0e0f18] px-3 py-2 text-xs font-semibold text-white transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              Oldest
              <span className="h-3 w-3 text-slate-400">↕</span>
            </button>

            <button
              type="button"
              className="nf-focus inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-400 transition-colors hover:bg-emerald-500/20"
            >
              <span className="h-3 w-3">✓</span>
              <span>Mark watched</span>
            </button>
          </div>
        </div>

        {/* Horizontal scrolling row of landscape episode cards */}
        <div className="relative">
          <div
            className="no-scrollbar nf-row-pad flex gap-3 overflow-x-auto scroll-smooth pb-4 pt-1 items-start"
          >
            {episodes.map((ep) => (
              <article
                key={ep.id}
                className="flex-none w-[260px] shrink-0 group"
              >
                <div className="relative aspect-video rounded-xl overflow-hidden border border-white/[0.08] bg-[#12131c] shadow-lg">
                  <img
                    src={ep.still_path}
                    alt={ep.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {/* Top-left episode badge */}
                  <span className="absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/70 px-2 py-0.5 text-[9px] font-bold text-white backdrop-blur-md">
                    E{ep.episode_number}
                  </span>
                  {/* Top-right watched eye icon */}
                  {ep.watched && (
                    <span className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg">
                      <Eye className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                  {/* Bottom-right duration pill */}
                  <span className="absolute right-2 bottom-2 z-10 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/70 px-2 py-0.5 text-[9px] font-bold text-white backdrop-blur-md">
                    {ep.runtime}m
                  </span>
                  {/* Hover play overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-xl">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </div>
                </div>

                <div className="mt-3">
                  <h3 className="line-clamp-1 text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                    {ep.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-slate-400">
                    {ep.overview}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* RELATED RECOMMENDATIONS */}
      <section className="relative z-10 nf-row-pad mb-20">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
            <Star className="h-3 w-3" aria-hidden="true" />
          </span>
          <h2 className="text-[18px] font-bold tracking-tight text-white sm:text-[20px]">
            You Might Also Like
          </h2>
        </div>

        <div className="relative">
          <div className="no-scrollbar nf-row-pad flex gap-4 overflow-x-auto scroll-smooth pb-4 pt-1 items-start">
            {recommendations.map((item) => (
              <div key={item.id} className="flex-none w-[170px] lg:w-[200px]">
                <MediaCard {...item} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_8px_24px_rgba(16,185,129,0.4)] transition-all hover:bg-emerald-400 hover:scale-110 cursor-pointer" aria-label="Scroll to top">
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
      </div>
    </div>
  );
}
