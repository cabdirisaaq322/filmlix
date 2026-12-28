import type { Metadata, Viewport } from 'next';

import './globals.css';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { AnnouncementBanner } from '@/components/AnnouncementBanner';

export const metadata: Metadata = {
  title: {
    default: 'FilmFlix - Watch Movies & TV Series Free Online',
    template: '%s | FilmFlix',
  },
  description: 'Stream movies and TV series in HD. Discover trending titles, top charts, and new releases on FilmFlix.',
  keywords: ['movies', 'tv series', 'streaming', 'free movies', 'watch online', 'hd movies'],
  authors: [{ name: 'FilmFlix' }],
  creator: 'FilmFlix',
  publisher: 'FilmFlix',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://filmflix.cc',
    siteName: 'FilmFlix',
    title: 'FilmFlix - Watch Movies & TV Series Free Online',
    description: 'Stream movies and TV series in HD on FilmFlix.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'FilmFlix',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FilmFlix - Watch Movies & TV Series',
    description: 'Stream movies and TV series in HD on FilmFlix.',
    images: ['/og-image.png'],
  },
  verification: {
    google: 'googlee14a5a4666db0580',
  },
  metadataBase: new URL('https://filmflix.cc'),
};

export const viewport: Viewport = {
  themeColor: '#08080c',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <head>
        <meta name="mnd-ver" content="vsu7w18hdzy9pvpb5rty1g" />
        <link rel="preconnect" href="https://image.tmdb.org" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'FilmFlix',
              url: 'https://filmflix.cc',
              potentialAction: {
                '@type': 'SearchAction',
                target: 'https://filmflix.cc/search?q={search_term_string}',
                'query-input': 'required name=search_term_string',
              },
            }),
          }}
        />
      </head>
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-[#08080c] text-slate-100">
        <Navbar />
        <AnnouncementBanner />
        <main className="box-border min-w-0 w-full max-w-full flex-1 pb-24 lg:pb-0">{children}</main>
        <Footer />
        {/* Adplox disabled — will unblock later */}
        {/* <script src="https://tags.adplox.com/p.js?z=x3cjcw3qr4" async /> */}
      </body>
    </html>
  );
}
