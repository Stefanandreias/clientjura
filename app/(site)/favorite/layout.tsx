// app/favorite/layout.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Avocați Favoriți - Lista ta personală de avocați | Enact',
  description: 'Vezi avocații salvați la favorite. Compară, contactează și alege cel mai potrivit avocat din lista ta personală.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  alternates: {
    canonical: 'https://www.juravia.at/favorite',
  },
  openGraph: {
    title: 'Avocați Favoriți - Lista ta personală | Enact',
    description: 'Vezi avocații salvați la favorite. Compară, contactează și alege cel mai potrivit avocat din lista ta personală.',
    url: 'https://www.juravia.at/favorite',
    siteName: 'Enact',
    type: 'website',
    locale: 'ro_RO',
  },
  twitter: {
    card: 'summary',
    title: 'Avocați Favoriți - Lista ta personală | Enact',
    description: 'Vezi avocații salvați la favorite. Compară, contactează și alege cel mai potrivit avocat.',
  },
};

export default function FavoriteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
