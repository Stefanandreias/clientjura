import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Linkedin,
  type LucideIcon,
} from "lucide-react";
import AboutJsonLd from "./components/AboutJsonLd";
import Reveal from "./components/Reveal";
import ProcessFlow from "./components/ProcessFlow";
import FilterShowcase from "./components/FilterShowcase";
import CityDeck from "./components/CityDeck";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://juravia.at";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Über Juravia | Anwaltssuche in Österreich",
  description:
    "Erfahren Sie mehr über Juravia, die digitale Plattform zur Anwaltssuche in Österreich. Finden und vergleichen Sie Rechtsanwälte nach Fachgebiet, Standort, Sprache und Verfügbarkeit.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    url: "/about",
    title: "Über Juravia | Anwaltssuche in Österreich",
    description:
      "Die digitale Plattform zur Anwaltssuche in Österreich: Rechtsanwälte nach Fachgebiet, Standort, Sprache, Bewertungen und Verfügbarkeit finden und vergleichen.",
    siteName: "Juravia",
    locale: "de_AT",
  },
  twitter: {
    card: "summary_large_image",
    title: "Über Juravia | Anwaltssuche in Österreich",
    description:
      "Die digitale Plattform zur Anwaltssuche in Österreich. Rechtsanwälte vergleichen und Beratung online oder vor Ort buchen.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

const CONTAINER = "w-full mx-auto max-w-350 px-5 sm:px-8";

/* TripAdvisor-style pill buttons */
const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-header px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-header/40";

/* Collage hero — imagini Unsplash temporare (de înlocuit ulterior), încărcate
   prin next/image (top-left mare, top-right mare, bottom-left mic, bottom-right lat). */
const COLLAGE = [
  { src: "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=700&q=80", span: "col-span-3", h: "h-48 sm:h-56", alt: "Professionelles Kanzlei-Umfeld mit Anwältin und Mandant" },
  { src: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=600&q=80", span: "col-span-2", h: "h-48 sm:h-56", alt: "Rechtsberatung im Besprechungsraum" },
  { src: "https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?auto=format&fit=crop&w=600&q=80", span: "col-span-2", h: "h-40 sm:h-44", alt: "Online-Videoberatung am Laptop" },
  { src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=700&q=80", span: "col-span-3", h: "h-40 sm:h-44", alt: "Modernes, professionelles Büroumfeld" },
];

const BENEFITS = [
  { img: "/assets/transparente.svg", title: "Transparente Anwaltssuche", text: "Vergleichen Sie Profile, Fachgebiete, Bewertungen und Beratungsformen auf einen Blick." },
  { img: "/assets/beratung.svg", title: "Sichere digitale Beratung", text: "Wählen Sie je nach Angebot zwischen Online-Video-Beratung und einem Termin in der Kanzlei." },
];

const SEARCH_POINTS = [
  { img: "/assets/relevant.svg", title: "Relevante Kriterien", text: "Filtern Sie nach Stadt, Rechtsgebiet, Sprache und Beratungsform." },
  { img: "/assets/bessere.svg", title: "Bessere Vergleichbarkeit", text: "Sehen Sie Bewertungen, Erfahrung und Profilinformationen auf einen Blick." },
  { img: "/assets/schnellere.svg", title: "Schnellere Entscheidung", text: "Finden Sie schneller Anwälte, die zu Ihrem Anliegen und Ihrer Situation passen." },
];

/* Date placeholder — vor fi înlocuite cu echipa reală (nume, rol, foto, LinkedIn). */
const TEAM = [
  {
    name: "Max Mustermann",
    role: "Gründung & Strategie",
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80",
    linkedin: "https://www.linkedin.com/",
  },
  {
    name: "Maria Beispiel",
    role: "Produkt & Plattform",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80",
    linkedin: "https://www.linkedin.com/",
  },
  {
    name: "Jonas Muster",
    role: "Technik & Entwicklung",
    image: "https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=300&q=80",
    linkedin: "https://www.linkedin.com/",
  },
];

function ReviewCard({
  icon: Icon,
  img,
  imgAlt,
  title,
  text,
  accent = false,
}: {
  icon?: LucideIcon;
  img?: string;
  imgAlt?: string;
  title: string;
  text: string;
  accent?: boolean;
}) {
  return (
    <div className={`h-full rounded-2xl border bg-white p-5 ${accent ? "border-header/25" : "border-border-light"}`}>
      {img ? (
        // SVG custom, fără fundal colorat; înălțime 36px, lățime auto (proporții păstrate)
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt={imgAlt ?? ""} aria-hidden={imgAlt ? undefined : true} className="h-9 w-auto" />
      ) : (
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent ? "bg-header text-white" : "bg-filterbg text-header"}`}>
          {Icon ? <Icon className="h-5 w-5" /> : null}
        </span>
      )}
      <h3 className="mt-4 text-base font-semibold text-primar">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{text}</p>
    </div>
  );
}

/* Conector subtil: săgeată dreapta pe desktop, în jos pe mobil. */
function FlowArrow() {
  return (
    <div className="flex items-center justify-center text-header/40" aria-hidden="true">
      <ArrowRight className="hidden h-5 w-5 lg:block" />
      <ArrowRight className="h-5 w-5 rotate-90 lg:hidden" />
    </div>
  );
}

export default function AboutPage() {
  return (
    <main className="bg-white text-fg">
      <AboutJsonLd />

      {/* ===== 1. HERO — collage stânga / text dreapta ===== */}
      <section className="border-b border-border-light bg-white">
        <div className={`${CONTAINER} pb-20 pt-8 md:pb-28 md:pt-10`}>
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-10">
            <ol className="flex items-center gap-2 text-sm text-placeholder">
              <li>
                <Link href="/" className="transition-colors hover:text-header">
                  Startseite
                </Link>
              </li>
              <li aria-hidden="true" className="text-border">/</li>
              <li>
                <span aria-current="page" className="font-medium text-primar">
                  Über Juravia
                </span>
              </li>
            </ol>
          </nav>

          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Conținut text (stânga) */}
            <div className="order-2 lg:order-1">
              <Reveal immediate>
                <h1 className="text-4xl font-bold leading-[1.14] tracking-tight text-fg md:text-[3.2rem]">
                  Der einfache Weg zum passenden{" "}
                  <span className="relative inline-block whitespace-nowrap">
                    Anwalt
                    {/* Linie zigzag decorativă, sub cuvânt */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 140 20"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-x-0 -bottom-3 h-[0.45em]"
                    >
                      <path
                        d="M2 13L14 6L26 13L38 6L50 13L62 6L74 13L86 6L98 13L110 6L122 13L134 6"
                        fill="none"
                        stroke="#10e656"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  </span>
                </h1>
              </Reveal>
              <Reveal immediate delay={0.08}>
                <p className="mt-6 text-lg leading-relaxed text-text-secondary">
                  Juravia hilft Ihnen, Rechtsanwälte in Österreich nach Ort,
                  Rechtsgebiet, Sprache und Bewertungen zu finden und eine Beratung
                  einfach anzufragen.
                </p>
              </Reveal>
              <Reveal immediate delay={0.16}>
                <ul className="mt-8 space-y-5">
                  {BENEFITS.map((b) => (
                    <li key={b.title} className="flex gap-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-transparent">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={b.img} alt="" aria-hidden="true" className="h-9 w-9" />
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-primar">{b.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-text-secondary">{b.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal immediate delay={0.24}>
                <div className="mt-9">
                  <Link href="/rechtsanwaelte" className={BTN_PRIMARY}>
                    Rechtsanwalt suchen <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Reveal>
            </div>

            {/* Collage de 4 imagini Unsplash (dreapta, temporare) */}
            <Reveal immediate delay={0.1} className="order-1 lg:order-2">
              <div className="grid grid-cols-5 gap-4">
                {COLLAGE.map((tile, i) => (
                  <div
                    key={tile.src}
                    className={`${tile.span} ${tile.h} relative overflow-hidden rounded-3xl border border-border-light bg-gray-100`}
                  >
                    <Image
                      src={tile.src}
                      alt={tile.alt}
                      fill
                      sizes="(max-width: 1024px) 50vw, 320px"
                      className="object-cover"
                      priority={i === 0}
                    />
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===== 3. WARUM JURAVIA ===== */}
      <section className="border-y border-border-light bg-[#f7faf8]">
        <div className={`${CONTAINER} py-20 md:py-28`}>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
            <Reveal className="lg:col-span-5">
              <h2 className="text-3xl font-bold tracking-tight text-primar md:text-4xl">
                Warum Juravia?
              </h2>
            </Reveal>
            <div className="space-y-6 lg:col-span-7">
              <Reveal delay={0.05}>
                <p className="text-lg leading-relaxed text-text-secondary">
                  Die Suche nach rechtlicher Unterstützung kann unübersichtlich und
                  zeitaufwendig sein. Oft ist unklar, welche Kanzlei zum eigenen
                  Anliegen passt und welche Informationen wirklich relevant sind.
                </p>
              </Reveal>
              <Reveal delay={0.12}>
                <p className="text-lg leading-relaxed text-text-secondary">
                  Juravia macht die Anwaltssuche klarer, transparenter und
                  digitaler. Relevante Informationen – Fachgebiete, Sprachen,
                  Erfahrung, Beratungsarten und Bewertungen – werden übersichtlich
                  dargestellt, sodass Sie vergleichen können, bevor Sie Kontakt
                  aufnehmen.
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 4. SO FUNKTIONIERT JURAVIA (dark premium band) ===== */}
      <section id="prozess" className="scroll-mt-24 bg-[#0a0a0b]">
        <div className={`${CONTAINER} py-20 md:py-28`}>
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                So funktioniert Juravia
              </h2>
              <p className="mt-4 text-zinc-400">
                Von der Suche bis zur Bewertung – ein klarer Weg in vier Schritten.
              </p>
            </div>
          </Reveal>
          <ProcessFlow />
        </div>
      </section>

      {/* ===== 5. GEZIELTE SUCHE — Filter-Fokus (hell, liquid-glass) ===== */}
      <section className={`${CONTAINER} py-20 md:py-28`}>
        <div className="grid items-center gap-14 lg:grid-cols-2">
          {/* Stânga: titlu + explicație + 3 puncte */}
          <div>
            <Reveal>
              <h2 className="text-3xl font-bold tracking-tight text-primar md:text-4xl">
                Finden Sie gezielter den passenden Anwalt
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-text-secondary">
                Juravia hilft Ihnen, die Suche nach rechtlicher Unterstützung
                Schritt für Schritt einzugrenzen – nach Ort, Rechtsgebiet, Sprache,
                Bewertungen, Erfahrung, Verfügbarkeit und Beratungsform.
              </p>
            </Reveal>
            <ul className="mt-8 space-y-5">
              {SEARCH_POINTS.map((p, i) => (
                <Reveal as="li" key={p.title} delay={0.05 + i * 0.08}>
                  <div className="flex gap-3.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.img} alt="" aria-hidden="true" className="h-9 w-9 shrink-0" />
                    <div>
                      <h3 className="text-base font-semibold text-fg">{p.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-fg">{p.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>

          {/* Dreapta: panou de filtre animat (mockup, nu căutare reală) */}
          <Reveal delay={0.1}>
            <FilterShowcase />
          </Reveal>
        </div>
      </section>

      {/* ===== 6. BEWERTUNGEN — zwei Arten + Prüfprozess ===== */}
      <section className={`${CONTAINER} py-20 md:py-28`}>
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-primar md:text-4xl">
              Zwei Arten von Bewertungen. Ein klarer Prüfprozess.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-text-secondary">
              Auf Juravia können Nutzer Bewertungen auf unterschiedliche Weise
              abgeben. Vor der Veröffentlichung werden Rückmeldungen geprüft, damit
              sie als Orientierungshilfe im Anwaltsprofil dienen können.
            </p>
          </div>
        </Reveal>

        {/* Flow: zwei Bewertungsarten → Prüfung → Sichtbar im Profil */}
        <div className="mt-14 flex flex-col items-stretch gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-col gap-4">
            <Reveal>
              <ReviewCard
                img="/assets/verifizierte.svg"
                title="Verifizierte Bewertung"
                text="Kann nach einer Juravia-Beratung abgegeben werden."
              />
            </Reveal>
            <Reveal delay={0.08}>
              <ReviewCard
                img="/assets/kundenbewertung.svg"
                title="Direkte Kundenbewertung"
                text="Kann auf Grundlage einer eigenen Erfahrung eingereicht werden."
              />
            </Reveal>
          </div>

          <FlowArrow />

          <Reveal delay={0.16} className="flex-1">
            <ReviewCard
              img="/assets/veroffentlichung.svg"
              title="Prüfung vor Veröffentlichung"
              text="Rückmeldungen werden geprüft, bevor sie öffentlich erscheinen."
              accent
            />
          </Reveal>

          <FlowArrow />

          <Reveal delay={0.24} className="flex-1">
            <ReviewCard
              img="/assets/sichtbar.svg"
              title="Sichtbar im Profil"
              text="Veröffentlichte Bewertungen helfen anderen Nutzern bei der Orientierung."
            />
          </Reveal>
        </div>
      </section>

      {/* ===== 9. RECHTLICHER HINWEIS ===== */}
      <section className={`${CONTAINER} pb-20 md:pb-28`}>
        <Reveal>
          {/* Bordură gradient (padding-box/border-box) cu border transparent;
             la hover bordura devine #10e656. Fundalul cardului rămâne alb. */}
          <div className="flex flex-col gap-4 rounded-3xl border-2 border-transparent p-8 transition-colors duration-200 [background:linear-gradient(#fff,#fff)_padding-box,linear-gradient(90deg,#cc66ef,#f75eba,#64a6f7)_border-box] hover:[background:linear-gradient(#fff,#fff)_padding-box,linear-gradient(#10e656,#10e656)_border-box] md:flex-row md:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/wichtiger.svg"
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              className="h-10 w-10 shrink-0"
            />
            <p className="text-sm leading-relaxed text-text-secondary md:text-base">
              <span className="font-semibold text-primar">Wichtiger Hinweis:</span>{" "}
              Juravia ist keine Rechtsanwaltskanzlei und erbringt keine
              Rechtsberatung. Die rechtliche Beratung erfolgt ausschließlich durch
              die auf der Plattform gelisteten Rechtsanwältinnen und Rechtsanwälte.
            </p>
          </div>
        </Reveal>
      </section>

      {/* ===== 10. FOKUS ÖSTERREICH ===== */}
      <section className="border-y border-border-light bg-[#f7faf8]">
        <div className={`${CONTAINER} py-20 md:py-28`}>
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
            {/* Stânga: text + linkuri crawlable (server-rendered) */}
            <Reveal className="lg:col-span-5">
              <h2 className="text-3xl font-bold tracking-tight text-primar md:text-4xl">
                Fokus auf Österreich
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-text-secondary">
                Juravia konzentriert sich auf die Anwaltssuche in Österreich – von
                großen Städten bis in die Regionen. Finden Sie Rechtsanwälte gezielt
                nach Standort, Rechtsgebiet, Sprache und Verfügbarkeit.
              </p>
              <div className="mt-8">
                <Link href="/rechtsanwaelte" className={BTN_PRIMARY}>
                  Alle Anwälte <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>

            {/* Dreapta: deck interactiv (client) */}
            <Reveal delay={0.1} className="lg:col-span-7">
              <CityDeck />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===== 11. TEAM ===== */}
      <section className={`${CONTAINER} py-20 md:py-28`}>
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-primar md:text-4xl">
              Das Team hinter Juravia
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-text-secondary">
              Juravia wird von einem Team entwickelt, das sich für den digitalen
              Zugang zu rechtlichen Dienstleistungen einsetzt – mit Fokus auf
              Transparenz, Verlässlichkeit und eine durchdachte Nutzererfahrung.
            </p>
          </div>
        </Reveal>
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-3">
          {TEAM.map((m, i) => (
            <Reveal key={m.name} delay={i * 0.08}>
              <div className="h-full rounded-3xl border border-border-light bg-white p-7 text-center">
                <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-full ring-1 ring-border-light">
                  <Image src={m.image} alt={`Foto von ${m.name}`} fill sizes="96px" className="object-cover object-top" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-primar">{m.name}</h3>
                <p className="mt-0.5 text-sm text-placeholder">{m.role}</p>
                <a
                  href={m.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`LinkedIn-Profil von ${m.name}`}
                  className="mt-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-light text-header transition-colors hover:bg-filterbg"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
