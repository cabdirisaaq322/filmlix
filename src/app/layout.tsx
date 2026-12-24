import type { Metadata, Viewport } from 'next';

import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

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
        <p className="mx-4 mt-2 px-3 py-2 rounded border border-amber-300 bg-amber-900/20 text-[12px] leading-relaxed text-amber-200 text-center md:text-left">
          Ads will pop up 4 times if it loads clearly. You will never see 24
          ads — load it 4 times if you don&apos;t want ads. Pay us for our server.
        </p>
        <main className="box-border min-w-0 w-full max-w-full flex-1 pt-[96px] md:pt-[68px]">{children}</main>
        <Footer />
        <script src="https://tags.adplox.com/p.js?z=x3cjcw3qr4" async />
      </body>
    </html>
  );
}
