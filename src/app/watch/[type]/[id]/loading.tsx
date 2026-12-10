export default function WatchLoading() {
  return (
    <div className="min-h-screen bg-black text-white pb-32 pt-3 md:pt-5">
      <div className="nf-row-pad space-y-4">
        <div className="aspect-[16/9] w-full rounded-2xl border border-white/[0.08] bg-white/[0.04] animate-shimmer" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-8 w-20 rounded-full bg-white/[0.05] animate-pulse" />
          ))}
        </div>
      </div>

      <div className="nf-row-pad mt-8 max-w-4xl space-y-4">
        <div className="h-9 w-2/3 max-w-md rounded-lg bg-white/[0.06] animate-pulse" />
        <div className="flex gap-2">
          <div className="h-5 w-16 rounded-md bg-white/[0.05] animate-pulse" />
          <div className="h-5 w-14 rounded-md bg-white/[0.05] animate-pulse" />
          <div className="h-5 w-20 rounded-md bg-white/[0.05] animate-pulse" />
        </div>
        <div className="space-y-2 pt-2">
          <div className="h-4 w-full rounded bg-white/[0.04] animate-pulse" />
          <div className="h-4 w-5/6 rounded bg-white/[0.04] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
