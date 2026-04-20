// app/help/(legal)/impressum/page.tsx
import type { Metadata } from "next";
import { LEGAL_PAGES } from "../_data/legal-nav";
import { LegalSection } from "../_components/LegalSection";
import { LegalPageToc } from "../_components/LegalPageToc";

const PAGE = LEGAL_PAGES.find((p) => p.slug === "impressum");

if (!PAGE) {
  throw new Error(
    "[impressum/page.tsx] Legal page config 'impressum' not found in LEGAL_PAGES."
  );
}

const SITE_URL = "https://juravia.at";
const LAST_UPDATED = "17.04.2026";
const LAST_UPDATED_ISO = "2026-04-17";

export const metadata: Metadata = {
  title: "Impressum",
  description: PAGE.description,
  alternates: { canonical: `${SITE_URL}${PAGE.href}` },
  openGraph: {
    title: "Impressum | Juravia",
    description: PAGE.description,
    url: `${SITE_URL}${PAGE.href}`,
    locale: "de_AT",
    type: "website",
  },
  robots: { index: true, follow: true },
};

const impressumJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}${PAGE.href}#webpage`,
  name: "Impressum — Juravia",
  url: `${SITE_URL}${PAGE.href}`,
  inLanguage: "de-AT",
  dateModified: LAST_UPDATED_ISO,
  description: PAGE.description,
  isPartOf: { "@id": `${SITE_URL}/#organization` },
};

export default function ImpressumPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(impressumJsonLd) }}
      />

      <article className="max-w-3xl">
        {/* Header */}
        <header className="mb-8 border-b border-border pb-6">
          <h1 className="text-3xl font-semibold tracking-tight text-text-primary lg:text-[2.25rem]">
            Impressum
          </h1>
          <p className="mt-3 text-sm text-placeholder">
            Informationspflicht laut § 5 ECG, § 14 UGB, § 63 GewO und
            Offenlegungspflicht laut § 25 MedienG.
          </p>
          <p className="mt-1 text-sm text-placeholder">
            Zuletzt aktualisiert am{" "}
            <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED}</time>
          </p>
        </header>

        {/* Mobile ToC */}
        <LegalPageToc anchors={PAGE!.anchors} />

        <div className="space-y-12">
          {/* 1 — DIENSTEANBIETER */}
          <LegalSection
            id="diensteanbieter"
            title="1. Diensteanbieter gemäß § 5 ECG"
          >
            <p>
              Angaben gemäß § 5 E-Commerce-Gesetz (ECG), § 14
              Unternehmensgesetzbuch (UGB) und § 63 Gewerbeordnung (GewO):
            </p>
            <address className="not-italic flex flex-col gap-0.5 rounded-lg border border-border-light bg-rect p-4">
              <strong>[FIRMENNAME_TBD]</strong>
              <span>[RECHTSFORM_TBD]</span>
              <span className="mt-2">[STRASSE_TBD]</span>
              <span>[PLZ_TBD] [ORT_TBD]</span>
              <span>Österreich</span>
              <span className="mt-2">
                Firmenbuchnummer: [FIRMENBUCHNUMMER_TBD]
              </span>
              <span>Firmenbuchgericht: [FIRMENBUCHGERICHT_TBD]</span>
              <span>UID-Nummer: [UID_TBD]</span>
              <span className="mt-2">
                Geschäftsführung: [GESCHAEFTSFUEHRUNG_TBD]
              </span>
              <span className="mt-2">
                Telefon:{" "}
                <a href="tel:[TELEFON_TBD]">[TELEFON_TBD]</a>
              </span>
              <span>
                E-Mail:{" "}
                <a href="mailto:[EMAIL_TBD]">[EMAIL_TBD]</a>
              </span>
              <span>
                Website:{" "}
                <a
                  href="https://juravia.at"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  juravia.at
                </a>
              </span>
            </address>
          </LegalSection>

          {/* 2 — UNTERNEHMENSGEGENSTAND */}
          <LegalSection
            id="unternehmensgegenstand"
            title="2. Unternehmensgegenstand"
          >
            <p>
              Betrieb einer Online-Plattform zur Vermittlung von
              Rechtsanwältinnen und Rechtsanwälten in Österreich
              (Marketplace-Modell). Juravia erbringt selbst keine
              Rechtsdienstleistungen und tritt ausschließlich als technischer
              Vermittler auf. Der Mandatsvertrag wird unmittelbar zwischen
              der Mandant:in und der Rechtsanwält:in geschlossen.
            </p>
            <p>
              Mitgliedschaft: [MITGLIEDSCHAFT_WKO_TBD]
            </p>
          </LegalSection>

          {/* 3 — AUFSICHTSBEHÖRDE */}
          <LegalSection
            id="aufsichtsbehoerde"
            title="3. Zuständige Aufsichtsbehörde"
          >
            <p>
              Gewerbebehörde gemäß § 63 GewO:
            </p>
            <address className="not-italic flex flex-col gap-0.5 rounded-lg border border-border-light bg-rect p-4">
              <strong>[AUFSICHTSBEHOERDE_TBD]</strong>
              <span>[AUFSICHT_ADRESSE_TBD]</span>
            </address>
          </LegalSection>

          {/* 4 — BERUFSRECHT */}
          <LegalSection id="berufsrecht" title="4. Berufsrecht">
            <p>
              Juravia selbst unterliegt keinen berufsrechtlichen
              Einschränkungen. Die über die Plattform vermittelten
              Rechtsanwält:innen unterliegen den folgenden berufsrechtlichen
              Vorschriften:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Rechtsanwaltsordnung (RAO)</strong> — Bundesgesetz
                über die Rechtsanwälte (RGBl. Nr. 96/1868 idgF).
              </li>
              <li>
                <strong>
                  Richtlinien für die Berufsausübung der Rechtsanwälte
                  (RL-BA)
                </strong>{" "}
                — Satzung der Rechtsanwaltskammer.
              </li>
              <li>
                <strong>Disziplinarstatut (DSt)</strong> — Disziplinarstatut
                für Rechtsanwälte und Rechtsanwaltsanwärter.
              </li>
              <li>
                <strong>EIRAG</strong> — Europäisches
                Rechtsanwalts-Integrationsgesetz.
              </li>
            </ul>
            <p>
              Die vollständigen Gesetzestexte sind über das{" "}
              <a
                href="https://www.ris.bka.gv.at"
                target="_blank"
                rel="noopener noreferrer"
              >
                Rechtsinformationssystem des Bundes (RIS)
              </a>{" "}
              abrufbar.
            </p>
            <p>
              Zuständige Rechtsanwaltskammern in Österreich:{" "}
              <a
                href="https://www.rechtsanwaelte.at"
                target="_blank"
                rel="noopener noreferrer"
              >
                www.rechtsanwaelte.at
              </a>
              .
            </p>
          </LegalSection>

          {/* 5 — OFFENLEGUNG */}
          <LegalSection
            id="offenlegung"
            title="5. Offenlegung gemäß § 25 MedienG"
          >
            <p>
              <strong>Medieninhaber und Herausgeber:</strong>
            </p>
            <address className="not-italic flex flex-col gap-0.5 rounded-lg border border-border-light bg-rect p-4">
              <strong>[FIRMENNAME_TBD]</strong>
              <span>[STRASSE_TBD]</span>
              <span>[PLZ_TBD] [ORT_TBD], Österreich</span>
              <span className="mt-2">
                Geschäftsführung: [GESCHAEFTSFUEHRUNG_TBD]
              </span>
            </address>
            <p>
              <strong>Grundlegende Richtung des Mediums:</strong> Information
              über die Dienstleistungen der Plattform Juravia.at, einem
              digitalen Marktplatz zur Vermittlung von Rechtsanwältinnen und
              Rechtsanwälten in Österreich. Bereitstellung von
              Informationsinhalten zu den Themen Recht, Rechtsberatung und
              Rechtsanwalt­suche. Die Plattform verfolgt keinerlei
              parteipolitische Ziele.
            </p>
            <p>
              <strong>
                Gesellschafter / Eigentumsverhältnisse:
              </strong>{" "}
              [GESELLSCHAFTER_TBD]
            </p>
          </LegalSection>

          {/* 6 — HAFTUNG INHALTE */}
          <LegalSection
            id="haftung-inhalte"
            title="6. Haftung für Inhalte dieser Website"
          >
            <p>
              Wir entwickeln die Inhalte dieser Website ständig weiter und
              bemühen uns, korrekte und aktuelle Informationen
              bereitzustellen. Leider können wir keine Haftung für die
              Korrektheit aller Inhalte auf dieser Website übernehmen,
              speziell für jene, die seitens Dritter bereitgestellt wurden
              (z.&nbsp;B. Profilinformationen der Rechtsanwält:innen,
              Bewertungen).
            </p>
            <p>
              Sollten Ihnen problematische oder rechtswidrige Inhalte
              auffallen, bitten wir Sie, uns umgehend zu kontaktieren. Sie
              finden unsere Kontaktdaten in Abschnitt 1.
            </p>
          </LegalSection>

          {/* 7 — HAFTUNG LINKS */}
          <LegalSection
            id="haftung-links"
            title="7. Haftung für Links auf dieser Website"
          >
            <p>
              Unsere Website enthält Links zu anderen Websites, deren Inhalt
              wir nicht verantworten. Eine Haftung für verlinkte Websites
              besteht für uns nicht, da wir von rechtswidrigen Tätigkeiten
              keine Kenntnis hatten und haben, uns solche Rechtswidrigkeiten
              auch bisher nicht aufgefallen sind und wir Links sofort
              entfernen würden, sobald uns Rechtswidrigkeiten bekannt werden.
            </p>
            <p>
              Wenn Ihnen rechtswidrige Links auf unserer Website auffallen,
              bitten wir Sie, uns zu kontaktieren. Sie finden die
              Kontaktdaten in Abschnitt 1.
            </p>
          </LegalSection>

          {/* 8 — ONLINE-STREITBEILEGUNG */}
          <LegalSection
            id="streitbeilegung"
            title="8. Online-Streitbeilegung (OS-Plattform)"
          >
            <p>
              Verbraucher:innen mit Sitz in der EU/im EWR haben die
              Möglichkeit, Beschwerden an die Online-Streitbeilegungs­plattform
              der Europäischen Kommission zu richten:
            </p>
            <p className="rounded-lg border border-border-light bg-rect p-4">
              <a
                href="https://ec.europa.eu/consumers/odr"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium"
              >
                https://ec.europa.eu/consumers/odr
              </a>
            </p>
            <p>
              Unsere E-Mail-Adresse für Streitbeilegungs­angelegenheiten
              lautet:{" "}
              <a href="mailto:[EMAIL_TBD]">[EMAIL_TBD]</a>.
            </p>
            <p>
              Juravia ist weder verpflichtet noch grundsätzlich bereit, an
              einem Streitbeilegungs­verfahren vor einer
              Verbraucherschlichtungs­stelle teilzunehmen. Etwaige
              gesetzliche Teilnahme­pflichten bleiben unberührt.
            </p>
          </LegalSection>
        </div>

        {/* Cross-links */}
        <aside className="mt-12 rounded-xl border border-border-light bg-rect p-5 text-sm text-text-secondary">
          <p className="font-semibold text-text-primary">
            Weiterführende Informationen
          </p>
          <nav aria-label="Verwandte rechtliche Seiten" className="mt-2 flex flex-col gap-1.5">
            <a href="/help/datenschutz">
              Datenschutzerklärung &amp; Cookies
            </a>
            <a href="/help/agb">
              Allgemeine Geschäftsbedingungen (AGB)
            </a>
            <a href="/help/gdpr">
              Ihre Datenschutzrechte (DSGVO)
            </a>
          </nav>
        </aside>
      </article>
    </>
  );
}