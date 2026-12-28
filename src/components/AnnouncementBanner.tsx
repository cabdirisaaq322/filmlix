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
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] shrink-0">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 3c-1.78 0-3.22 1.44-3.22 3.22c0 .61.17 1.2.47 1.72l2.23 2.86c.12.15.28.27.47.33c.18.07.39.07.57-.02l2.23-1.13c.34-.17.58-.54.58-.96c0-.32-.12-.62-.32-.85l-.79-1.07c-.16-.22-.25-.5-.25-.78c0-.53.42-.96.96-.96h.05c.37 0 .69.21.84.55l1.58 2.08c.15.2.36.31.59.31c.12 0 .24-.03.35-.09c.21-.13.41-.36.5-.64l1.06-3.2c.16-.48.5-.86.94-1.04c.2-.09.42-.12.64-.08c.19.03.37.13.54.3c.38.36.58.85.58 1.36c0 .38-.14.74-.39 1.02l-2.01 2.3c-.22.25-.34.59-.34.92c0 .54.43.98.97.98c.31 0 .62-.14.84-.38l2.75-2.77c.1-.1.22-.17.34-.2c.21-.07.43-.08.64-.02c.2.06.39.19.54.37c.29.33.45.75.45 1.19c0 .53-.42.96-.96.96h-.05c-.37 0-.69-.21-.84-.55l-1.58-2.08c-.15-.2-.36-.31-.59-.31c-.12 0-.24.03-.35.09c-.21.13-.41.36-.5.64l-1.06 3.2c-.16.48-.5.86-.94 1.04c-.2.09-.42.12-.64.08c-.19-.03-.37-.13-.54-.3c-.38-.36-.58-.85-.58-1.36c0-.38.14-.74.39-1.02l2.01-2.3c.22-.25.34-.59.34-.92c0-.54-.43-.98-.97-.98c-.31 0-.62.14-.84.38l-2.75 2.77c-.1.1-.22.17-.34.2c-.21.07-.43.08-.64.02c-.2-.06-.39-.19-.54-.37c-.29-.33-.45-.75-.45-1.19c0-.53.42-.96.96-.96h.05c.37 0 .69.21.84.55l1.58 2.08c.15.2.36.31.59.31c.12 0 .24-.03.35-.09c.21-.13.41-.36.5-.64l1.06-3.2c.16-.48.5-.86.94-1.04c.2-.09.42-.12.64-.08c.19-.03.37-.13.54-.3c.38-.36.58-.85.58-1.36c0-.38-.14-.74-.39-1.02z" />
            </svg>
          </span>
          <span className="text-sm leading-relaxed text-slate-200">{ANNOUNCEMENT_TEXT}</span>
        </div>
      </div>
    </section>
  );
}
