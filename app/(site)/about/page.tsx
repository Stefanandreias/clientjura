import type { Metadata } from "next";
import AboutJsonLd from "./components/AboutJsonLd";
import MissionTop from "./components/MissionTop";
import PrinciplesSection from "./components/PrinciplesSection";


const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://juravia.at";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Despre Enact | Platformă de listing pentru avocați",
  description:
    "Enact standardizează informațiile relevante pentru alegerea unui avocat: specializări, tarife, disponibilitate și recenzii, într-un flux predictibil de la căutare la programare.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    url: "/about",
    title: "Despre Enact",
    description:
      "Căutare, comparație și programare avocați într-o experiență clară și coerentă.",
    siteName: "Enact",
    locale: "ro_RO",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function AboutPage() {
  return (
    <main className="mx-auto bg-white text-slate-900">
      <AboutJsonLd />
      <MissionTop />
      <PrinciplesSection />
      <div className="h-24" />
    </main>
  );
}
