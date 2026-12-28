'use client';

import { useState } from 'react';
import Link from 'next/link';

/* ==========================================================================
   Announcement banner — edit the text below to show your own message.
   Example: "No ads for 2 days — enjoy it!" or "Ads disabled until further notice."
   ========================================================================== */
const ANNOUNCEMENT_TEXT =
  'No ads until further notice — enjoy it!';

export function AnnouncementBanner() {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'FilmFlix',
          text: 'Watch movies and TV series in HD — free on FilmFlix.',
          url: typeof window !== 'undefined' ? window.location.origin : '',
        });
        return;
      } catch {
        // User cancelled or share failed — fall through to clipboard copy
      }
    }
    // Fallback: copy URL to clipboard
    if (typeof navigator.clipboard !== 'undefined' && typeof window !== 'undefined') {
      try {
        await navigator.clipboard.writeText(window.location.origin);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // clipboard unavailable — ignore
      }
    }
  };

  return (
    <section className="w-full border-y border-white/[0.06] bg-[#07070b]/60 backdrop-blur-sm">
      <div className="mx-4 lg:mx-12 max-w-[1680px]">
        <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 sm:px-6 sm:py-4 backdrop-blur-md">
          <a
            href="https://t.me/filmflixoffi"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0088cc] text-white transition-all hover:bg-[#007bb5] shadow-[0_0_12px_rgba(0,136,204,0.45)] cursor-pointer"
            aria-label="Join Telegram channel"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 3c-1.78 0-3.22 1.44-3.22 3.22c0 .61.17 1.2.47 1.72l2.23 2.86c.12.15.28.27.47.33c.18.07.39.07.57-.02l2.23-1.13c.34-.17.58-.54.58-.96c0-.32-.12-.62-.32-.85l-.79-1.07c-.16-.22-.25-.5-.25-.78c0-.53.42-.96.96-.96h.05c.37 0 .69.21.84.55l1.58 2.08c.15.2.36.31.59.31c.12 0 .24-.03.35-.09c.21-.13.41-.36.5-.64l1.06-3.2c.16-.48.5-.86.94-1.04c.2-.09.42-.12.64-.08c.19.03.37.13.54.3c.38.36.58.85.58 1.36c0 .38-.14.74-.39 1.02l-2.01 2.3c-.22.25-.34.59-.34.92c0 .54.43.98.97.98c.31 0 .62-.14.84-.38l2.75-2.77c-.1.1-.22.17-.34.2c-.21-.07-.43-.08-.64-.02c-.2-.06-.39-.19-.54-.37c-.29-.33-.45-.75-.45-1.19c0-.53.42-.96.96-.96h-.05c-.37 0-.69-.21-.84-.55l-1.58-2.08c-.15-.2-.36-.31-.59-.31c-.12 0-.24.03-.35-.09c-.21.13-.41-.36-.5-.64l-1.06 3.2c-.16.48-.5.86-.94 1.04c-.2.09-.42-.12-.64-.08c-.19-.03-.37-.13-.54-.3c-.38-.36-.58-.85-.58-1.36c0-.38-.14-.74-.39-1.02z" />
            </svg>
          </a>
          <span className="flex-1 text-sm leading-relaxed text-slate-200">
            {ANNOUNCEMENT_TEXT}
          </span>
          <button
            type="button"
            onClick={handleShare}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] transition-all hover:bg-white/[0.10] hover:border-white/20 cursor-pointer"
            aria-label="Share FilmFlix with a friend"
          >
            {copied ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00ff88" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0088cc" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                <polyline points="16 6 12 2 8 6" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
