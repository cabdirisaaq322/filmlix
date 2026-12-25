export default function WatchLoading() {
  return (
    <div className="min-h-screen bg-[#06060a] text-white pb-24">
      <div className="mx-auto max-w-[1440px] space-y-8 pt-3 md:pt-5">
        <div className="nf-row-pad">
          <div className="h-7 w-40 rounded-full bg-white/[0.05] animate-pulse" />
        </div>

        <div className="nf-row-pad -mt-4 space-y-3">
          <div className="aspect-[16/9] w-full rounded-2xl border border-white/[0.08] bg-white/[0.04] animate-shimmer" />
          <div className="h-20 w-full rounded-2xl border border-white/[0.06] bg-white/[0.025] animate-pulse" />
        </div>

        <div className="nf-row-pad">
          <div className="flex gap-8 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 md:p-9">
            <div className="hidden aspect-[2/3] w-[180px] shrink-0 rounded-xl bg-white/[0.05] animate-pulse md:block" />
            <div className="flex-1 space-y-4">
              <div className="h-6 w-28 rounded-full bg-white/[0.05] animate-pulse" />
              <div className="h-10 w-2/3 max-w-md rounded-lg bg-white/[0.06] animate-pulse" />
              <div className="flex gap-2">
                <div className="h-5 w-16 rounded-md bg-white/[0.05] animate-pulse" />
                <div className="h-5 w-14 rounded-md bg-white/[0.05] animate-pulse" />
                <div className="h-5 w-20 rounded-md bg-white/[0.05] animate-pulse" />
              </div>
              <div className="space-y-2 pt-2">
                <div className="h-4 w-full max-w-2xl rounded bg-white/[0.04] animate-pulse" />
                <div className="h-4 w-4/5 max-w-xl rounded bg-white/[0.04] animate-pulse" />
              </div>
              <div className="flex gap-2.5 pt-2">
                <div className="h-10 w-32 rounded-full bg-white/[0.07] animate-pulse" />
                <div className="h-10 w-28 rounded-full bg-white/[0.04] animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
