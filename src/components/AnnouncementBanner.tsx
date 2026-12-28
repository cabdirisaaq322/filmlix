'use client';

import { cn } from '@/lib/utils';

/* ==========================================================================
   Announcement banner — edit the text below to show your own message.
   Example: "No ads for 2 days — enjoy it!" or "Ads disabled until further notice."
   ========================================================================== */
const ANNOUNCEMENT_TEXT =
  'No ads until further notice — enjoy it!';

export function AnnouncementBanner() {
  return (
    <section className="w-full border-y border-white/[0.06] bg-[#07070b]/60 backdrop-blur-sm">
      <div className="mx-4 lg:mx-12 max-w-[1680px]">
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 sm:px-6 sm:py-4 backdrop-blur-md">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white shrink-0">
            <span className="h-3 w-3 bg-white rounded-full" aria-hidden="true" />
          </span>
          <span className="text-sm leading-relaxed text-slate-200">{ANNOUNCEMENT_TEXT}</span>
        </div>
      </div>
    </section>
  );
}
