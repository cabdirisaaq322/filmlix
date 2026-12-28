'use client';

import { useEffect, useState } from 'react';

/* ==========================================================================
   Announcement banner — edit the text below to show your own message.
   Example: "No ads for 2 days — enjoy it!" or "Ads disabled until further notice."
   ========================================================================== */
const ANNOUNCEMENT_TEXT =
  'No ads until further notice — enjoy it!';

const DISMISS_KEY = 'filmflix_ad_free_banner_dismissed_v1';

/* Telegram paper-plane logo */
const TelegramLogo = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 3c-1.78 0-3.22 1.44-3.22 3.22c0 .61.17 1.2.47 1.72l2.23 2.86c.12.15.28.27.47.33c.18.07.39.07.57-.02l2.23-1.13c.34-.17.58-.54.58-.96c0-.32-.12-.62-.32-.85l-.79-1.07c-.16-.22-.25-.5-.25-.78c0-.53.42-.96.96-.96h.05c.37 0 .69.21.84.55l1.58 2.08c.15.2.36.31.59.31c.12 0 .24-.03.35-.09c-.21-.13-.41-.36-.5-.64l-1.06 3.2c-.16.48-.5.86-.94 1.04c-.2.09-.42-.12-.64-.08c-.19-.03-.37-.13-.54-.3c-.38-.36-.58-.85-.58-1.36c0-.38-.14-.74-.39-1.02l-2.01 2.3c-.22.25-.34.59-.34.92c0 .54.43.98.97.98c-.31 0-.62.14-.84-.38l2.75-2.77c-.1.1-.22.17-.34.2c-.21-.07-.43-.08-.64-.02c-.2-.06-.39-.19-.54-.37c-.29-.33-.45-.75-.45-1.19c0-.53.42-.96.96-.96h-.05c-.37 0-.69-.21-.84-.55l-1.58-2.08c-.15-.2-.36-.31-.59-.31c-.12 0-.24.03-.35-.09c-.21-.13-.41-.36-.5-.64l1.06-3.2c-.16.48-.5.86-.94 1.04c-.2.09-.42-.12-.64-.08c-.19-.03-.37-.13-.54-.3c-.38-.36-.58-.85-.58-1.36c0-.38-.14-.74-.39-1.02z" />
  </svg>
);

export function AnnouncementBanner() {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDismissed(localStorage.getItem(DISMISS_KEY) === '1');
    }
  }, []);

  const handleDismiss = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(DISMISS_KEY, '1');
    }
    setDismissed(true);
  };

  if (dismissed) return null;

  return (
    <section className="w-full border-y border-white/[0.06] bg-[#07070b]/60 backdrop-blur-sm">
      <div className="mx-2 sm:mx-4 lg:mx-12 max-w-[1680px]">
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 sm:px-4 sm:py-2.5 backdrop-blur-sm">
          <a
            href="https://t.me/filmflixoffi"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0088cc] text-white transition-all hover:bg-[#007bb5] shadow-[0_0_10px_rgba(0,136,204,0.4)] cursor-pointer"
            aria-label="Join FilmFlix on Telegram"
          >
            <TelegramLogo />
          </a>
          <span className="flex-1 min-w-0 text-[12px] leading-relaxed text-slate-200 md:text-sm md:leading-[1.5] whitespace-pre-wrap">
            {ANNOUNCEMENT_TEXT}
          </span>
          <button
            type="button"
            onClick={handleDismiss}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.02] p-1.5 text-slate-400 transition-all hover:bg-white/[0.08] hover:text-white cursor-pointer"
            aria-label="Dismiss announcement"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
