// app/favorite/layout.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.juravia.at'),
  title: 'Gespeicherte Anwälte – Ihre persönliche Merkliste | Juravia',
  description:
    'Ihre gespeicherten Anwälte auf einen Blick. Vergleichen Sie Profile, Bewertungen und Honorare und wählen Sie die passende Kanzlei in Österreich.',
  // Persönliche, nutzerspezifische Seite → nicht indexieren.
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  alternates: {
    canonical: 'https://www.juravia.at/favorite',
  },
  openGraph: {
    title: 'Gespeicherte Anwälte – Ihre persönliche Merkliste | Juravia',
    description:
      'Ihre gespeicherten Anwälte auf einen Blick. Vergleichen Sie Profile, Bewertungen und Honorare und wählen Sie die passende Kanzlei.',
    url: 'https://www.juravia.at/favorite',
    siteName: 'Juravia',
    type: 'website',
    locale: 'de_AT',
  },
  twitter: {
    card: 'summary',
    title: 'Gespeicherte Anwälte – Ihre persönliche Merkliste | Juravia',
    description:
      'Ihre gespeicherten Anwälte auf einen Blick. Vergleichen Sie Profile, Bewertungen und Honorare.',
  },
};

export default function FavoriteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
