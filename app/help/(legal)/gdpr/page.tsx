// app/help/(legal)/gdpr/page.tsx
import type { Metadata } from "next";
import { LEGAL_PAGES } from "../_data/legal-nav";
import { LegalSection } from "../_components/LegalSection";
import { LegalPageToc } from "../_components/LegalPageToc";

const PAGE = LEGAL_PAGES.find((p) => p.slug === "gdpr");

if (!PAGE) {
  throw new Error(
    "[gdpr/page.tsx] Legal page config 'gdpr' not found in LEGAL_PAGES."
  );
}

const SITE_URL = "https://juravia.at";
const LAST_UPDATED = "16.04.2026";
const LAST_UPDATED_ISO = "2026-04-16";

export const metadata: Metadata = {
  title: "Datenschutzrechte (DSGVO)",
  description: PAGE.description,
  alternates: { canonical: `${SITE_URL}${PAGE.href}` },
  openGraph: {
    title: "Datenschutzrechte (DSGVO) | Juravia",
    description: PAGE.description,
    url: `${SITE_URL}${PAGE.href}`,
    locale: "de_AT",
    type: "article",
  },
  robots: { index: true, follow: true },
};

const gdprJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}${PAGE.href}#webpage`,
  name: "Datenschutzrechte (DSGVO) — Juravia",
  url: `${SITE_URL}${PAGE.href}`,
  inLanguage: "de-AT",
  dateModified: LAST_UPDATED_ISO,
  description: PAGE.description,
  isPartOf: { "@id": `${SITE_URL}/#organization` },
};

export default function GdprPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gdprJsonLd) }}
      />

      <article className="max-w-3xl">
        {/* Header */}
        <header className="mb-8 border-b border-border pb-6">
          <h1 className="text-3xl font-semibold tracking-tight text-text-primary lg:text-[2.25rem]">
            Ihre Datenschutzrechte (DSGVO)
          </h1>
          <p className="mt-3 text-sm text-placeholder">
            Zuletzt aktualisiert am{" "}
            <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED}</time>
          </p>
        </header>

        {/* Mobile ToC (Bottom Sheet) */}
        <LegalPageToc anchors={PAGE!.anchors} />

        {/* Intro */}
        <div className="mb-10 space-y-4">
          <p className="text-base leading-relaxed text-text-secondary">
            Die Datenschutz-Grundverordnung (DSGVO) und das österreichische
            Datenschutzgesetz (DSG) räumen Ihnen als betroffener Person
            umfassende Rechte ein, wenn wir Ihre personenbezogenen Daten
            verarbeiten.
          </p>
          <p className="rounded-xl border border-border-light bg-rect p-4 text-sm leading-relaxed text-text-secondary">
            <strong className="text-text-primary">
              Ihre Daten sind bei Juravia sicher.
            </strong>{" "}
            Auf dieser Seite erfahren Sie Schritt für Schritt, welche Rechte
            Ihnen zustehen und wie Sie diese auf unserer Plattform ausüben
            können — direkt über Ihr Dashboard oder per Anfrage an unseren
            Datenschutz-Kontakt.
          </p>
        </div>

        <div className="space-y-12">
          {/* 1 — ÜBERBLICK */}
          <LegalSection id="ueberblick" title="1. Überblick über Ihre Rechte">
            <p>
              Die DSGVO gewährt Ihnen die folgenden Rechte in Bezug auf Ihre
              personenbezogenen Daten. Diese Rechte gelten für alle
              Nutzer:innen der Plattform — Mandant:innen ebenso wie
              Rechtsanwält:innen (Vendor).
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-2 pr-4 font-semibold text-text-primary">
                      Recht
                    </th>
                    <th className="py-2 pr-4 font-semibold text-text-primary">
                      Artikel
                    </th>
                    <th className="py-2 font-semibold text-text-primary">
                      Kurzfassung
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light">
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-text-primary">Auskunft</td>
                    <td className="py-3 pr-4 align-top">Art. 15</td>
                    <td className="py-3 align-top">Erfahren, welche Daten wir von Ihnen verarbeiten.</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-text-primary">Berichtigung</td>
                    <td className="py-3 pr-4 align-top">Art. 16</td>
                    <td className="py-3 align-top">Unrichtige Daten korrigieren lassen.</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-text-primary">Löschung</td>
                    <td className="py-3 pr-4 align-top">Art. 17</td>
                    <td className="py-3 align-top">Daten unter bestimmten Voraussetzungen löschen lassen.</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-text-primary">Einschränkung</td>
                    <td className="py-3 pr-4 align-top">Art. 18</td>
                    <td className="py-3 align-top">Verarbeitung vorübergehend einschränken.</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-text-primary">Datenübertragbarkeit</td>
                    <td className="py-3 pr-4 align-top">Art. 20</td>
                    <td className="py-3 align-top">Ihre Daten in einem strukturierten Format erhalten.</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-text-primary">Widerspruch</td>
                    <td className="py-3 pr-4 align-top">Art. 21</td>
                    <td className="py-3 align-top">Der Verarbeitung in bestimmten Fällen widersprechen.</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-text-primary">Widerruf</td>
                    <td className="py-3 pr-4 align-top">Art. 7 Abs. 3</td>
                    <td className="py-3 align-top">Eine erteilte Einwilligung jederzeit zurücknehmen.</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top font-medium text-text-primary">Beschwerde</td>
                    <td className="py-3 pr-4 align-top">Art. 77</td>
                    <td className="py-3 align-top">Sich bei der Datenschutzbehörde beschweren.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              Die Ausübung Ihrer Rechte ist für Sie kostenfrei. Wir antworten
              innerhalb eines Monats nach Eingang Ihrer Anfrage (Art. 12
              Abs. 3 DSGVO).
            </p>
          </LegalSection>

          {/* 2 — AUSKUNFT */}
          <LegalSection id="auskunft" title="2. Auskunftsrecht (Art. 15 DSGVO)">
            <p>
              Sie haben das Recht, von uns eine Bestätigung darüber zu
              verlangen, ob und welche personenbezogenen Daten wir über Sie
              verarbeiten, sowie eine Kopie dieser Daten zu erhalten.
            </p>
            <h3 className="mt-2 text-base font-semibold text-text-primary">
              Was umfasst die Auskunft bei Juravia?
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Profildaten</strong> — Name, E-Mail, Telefonnummer,
                Adresse, Fachgebiete (bei Vendor:innen), Profilbild.
              </li>
              <li>
                <strong>Buchungshistorie</strong> — alle bisherigen
                Terminbuchungen, Status (abgeschlossen, storniert, offen),
                Datum und Uhrzeit.
              </li>
              <li>
                <strong>Hochgeladene Dokumente</strong> — auf AWS S3
                gespeicherte Fall-Unterlagen, KYC-Dokumente und Bank
                Statements (soweit noch vorhanden).
              </li>
              <li>
                <strong>Zahlungsprotokolle</strong> — Transaktionsdaten
                (Beträge, Zeitstempel, Status) aus dem Stripe-Escrow-System.
              </li>
              <li>
                <strong>Kommunikationsdaten</strong> — gespeicherte
                Chat-Nachrichten und Bewertungen.
              </li>
              <li>
                <strong>Technische Daten</strong> — Server-Logfiles (sofern
                innerhalb der Speicherfrist von 14 Tagen).
              </li>
            </ul>
            <h3 className="mt-4 text-base font-semibold text-text-primary">
              So stellen Sie eine Anfrage
            </h3>
            <p>
              Senden Sie eine formlose E-Mail an{" "}
              <a href="mailto:[DATENSCHUTZ_EMAIL_TBD]">
                [DATENSCHUTZ_EMAIL_TBD]
              </a>{" "}
              mit dem Betreff „Auskunftsanfrage". Wir werden Ihre Identität
              prüfen (z.&nbsp;B. anhand der registrierten E-Mail-Adresse) und
              Ihnen innerhalb eines Monats die gewünschten Informationen in
              einem gängigen elektronischen Format (PDF oder JSON)
              bereitstellen.
            </p>
          </LegalSection>

          {/* 3 — BERICHTIGUNG */}
          <LegalSection
            id="berichtigung"
            title="3. Recht auf Berichtigung (Art. 16 DSGVO)"
          >
            <p>
              Sie haben das Recht, die unverzügliche Berichtigung unrichtiger
              personenbezogener Daten sowie unter Berücksichtigung der
              Verarbeitungszwecke die Vervollständigung unvollständiger Daten
              zu verlangen.
            </p>
            <h3 className="mt-2 text-base font-semibold text-text-primary">
              Selbständig änderbare Daten
            </h3>
            <p>
              Die meisten Profildaten (Name, Adresse, Telefonnummer,
              Profilbild, Fachgebiete, Verfügbarkeitsslots) können Sie
              jederzeit <strong>direkt über Ihr Dashboard</strong> bearbeiten.
              Änderungen werden sofort wirksam.
            </p>
            <h3 className="mt-4 text-base font-semibold text-text-primary">
              Daten mit erneuter Validierung
            </h3>
            <p>Bestimmte verifizierte Daten können nicht ohne Weiteres geändert werden:</p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>KYC-Daten (Stripe Identity):</strong> Wurde Ihr
                Ausweisdokument und Selfie bereits verifiziert, erfordert
                eine Änderung der Identitätsdaten eine{" "}
                <strong>erneute KYC-Prüfung</strong> über Stripe Identity.
              </li>
              <li>
                <strong>Bankverbindung (IBAN):</strong> Eine Änderung des
                verifizierten IBAN erfordert die Vorlage eines aktuellen
                Kontoauszugs (Bank Statement) und eine{" "}
                <strong>manuelle Freigabe durch Juravia</strong>. Aus
                Sicherheitsgründen gilt eine Cooldown-Periode (Details siehe{" "}
                <a href="/help/agb#preise-zahlung">AGB Abschnitt 6.6</a>).
              </li>
            </ul>
            <p>
              Für Änderungen, die Sie nicht selbst durchführen können, wenden
              Sie sich an{" "}
              <a href="mailto:[DATENSCHUTZ_EMAIL_TBD]">
                [DATENSCHUTZ_EMAIL_TBD]
              </a>
              .
            </p>
          </LegalSection>

          {/* 4 — LÖSCHUNG */}
          <LegalSection
            id="loeschung"
            title="4. Recht auf Löschung (Art. 17 DSGVO)"
          >
            <p>
              Sie haben das Recht, die Löschung Ihrer personenbezogenen Daten
              zu verlangen, wenn einer der in Art. 17 DSGVO genannten Gründe
              vorliegt — insbesondere wenn die Daten für den ursprünglichen
              Zweck nicht mehr erforderlich sind oder Sie Ihre Einwilligung
              widerrufen.
            </p>
            <h3 className="mt-2 text-base font-semibold text-text-primary">
              So löschen Sie Ihr Konto
            </h3>
            <p>
              Sowohl Mandant:innen als auch Rechtsanwält:innen können die
              Kontoschließung <strong>direkt über das Dashboard</strong>{" "}
              beantragen. Nach Eingang Ihres Antrags gelten folgende Fristen:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-2 pr-4 font-semibold text-text-primary">
                      Datenkategorie
                    </th>
                    <th className="py-2 pr-4 font-semibold text-text-primary">
                      Löschfrist
                    </th>
                    <th className="py-2 font-semibold text-text-primary">
                      Grundlage
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light">
                  <tr>
                    <td className="py-3 pr-4 align-top">Profildaten</td>
                    <td className="py-3 pr-4 align-top">
                      <strong>2 Jahre</strong> nach Kontoschließung
                    </td>
                    <td className="py-3 align-top">
                      Berechtigtes Interesse (Streitbeilegung, Rechtsansprüche)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top">
                      Finanz- und Rechnungsdaten
                    </td>
                    <td className="py-3 pr-4 align-top">
                      <strong>7 Jahre</strong> ab Ende des Geschäftsjahres
                    </td>
                    <td className="py-3 align-top">
                      § 132 BAO, § 212 UGB (gesetzliche Aufbewahrungspflicht)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top">
                      KYC-Ergebnisse (ohne biometrische Rohdaten)
                    </td>
                    <td className="py-3 pr-4 align-top">
                      Gesetzlich vorgesehene Dauer
                    </td>
                    <td className="py-3 align-top">
                      Geldwäscherechtliche Pflichten
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top">
                      Kommunikation (Chat)
                    </td>
                    <td className="py-3 pr-4 align-top">
                      3 Jahre nach Mandatsende
                    </td>
                    <td className="py-3 align-top">
                      Verjährungsfrist (§ 1489 ABGB)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top">Bewertungen</td>
                    <td className="py-3 pr-4 align-top">
                      Anonymisiert oder gelöscht
                    </td>
                    <td className="py-3 align-top">Bei Kontoschließung</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top">Server-Logfiles</td>
                    <td className="py-3 pr-4 align-top">14 Tage</td>
                    <td className="py-3 align-top">Automatische Löschung</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              <strong>Wichtig:</strong> Die Löschung kann nicht durchgeführt
              werden, solange noch offene Buchungen, laufende Streitigkeiten
              oder Auszahlungsansprüche bestehen. In diesen Fällen werden Sie
              informiert.
            </p>
          </LegalSection>

          {/* 5 — EINSCHRÄNKUNG */}
          <LegalSection
            id="einschraenkung"
            title="5. Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)"
          >
            <p>
              Sie können die Einschränkung der Verarbeitung Ihrer Daten
              verlangen, wenn:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                Sie die <strong>Richtigkeit</strong> Ihrer Daten bestreiten —
                für die Dauer der Überprüfung;
              </li>
              <li>
                die Verarbeitung <strong>unrechtmäßig</strong> ist, Sie aber
                die Löschung ablehnen und stattdessen die Einschränkung
                verlangen;
              </li>
              <li>
                Juravia die Daten <strong>nicht mehr benötigt</strong>, Sie
                diese aber zur Geltendmachung, Ausübung oder Verteidigung von
                Rechtsansprüchen brauchen;
              </li>
              <li>
                Sie <strong>Widerspruch</strong> gemäß Art. 21 DSGVO
                eingelegt haben — solange noch nicht feststeht, ob unsere
                berechtigten Gründe überwiegen.
              </li>
            </ul>
            <p>
              Eingeschränkte Daten werden gesperrt und — abgesehen von der
              Speicherung — nur noch mit Ihrer Einwilligung oder zur
              Geltendmachung von Rechtsansprüchen verarbeitet.
            </p>
          </LegalSection>

          {/* 6 — DATENÜBERTRAGBARKEIT */}
          <LegalSection
            id="datenuebertragbarkeit"
            title="6. Recht auf Datenübertragbarkeit (Art. 20 DSGVO)"
          >
            <p>
              Sie haben das Recht, die Sie betreffenden personenbezogenen
              Daten, die Sie uns bereitgestellt haben, in einem{" "}
              <strong>strukturierten, gängigen und maschinenlesbaren
              Format</strong>{" "}
              zu erhalten. Auf Wunsch übermitteln wir diese Daten auch direkt
              an einen anderen Verantwortlichen, sofern dies technisch möglich
              ist.
            </p>
            <h3 className="mt-2 text-base font-semibold text-text-primary">
              Was können Sie exportieren?
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Profildaten</strong> — sämtliche von Ihnen
                eingegebenen Angaben.
              </li>
              <li>
                <strong>Buchungshistorie</strong> — alle Termine mit Datum,
                Uhrzeit, Status und Rechtsgebiet.
              </li>
              <li>
                <strong>Hochgeladene Dokumente</strong> — Fall-Unterlagen und
                sonstige Uploads (aus AWS S3).
              </li>
              <li>
                <strong>Zahlungsprotokolle</strong> — Transaktionsübersicht
                aus dem Stripe-Escrow-System.
              </li>
              <li>
                <strong>Bewertungen</strong> — von Ihnen abgegebene
                Bewertungstexte und Sternebewertungen.
              </li>
            </ul>
            <h3 className="mt-4 text-base font-semibold text-text-primary">
              Format und Bereitstellung
            </h3>
            <p>
              Die Daten werden Ihnen als <strong>JSON</strong> oder{" "}
              <strong>CSV</strong> (maschinenlesbar) und ergänzend als{" "}
              <strong>PDF</strong> (menschenlesbar) bereitgestellt. Senden Sie
              Ihre Anfrage an{" "}
              <a href="mailto:[DATENSCHUTZ_EMAIL_TBD]">
                [DATENSCHUTZ_EMAIL_TBD]
              </a>{" "}
              mit dem Betreff „Datenübertragbarkeit".
            </p>
          </LegalSection>

          {/* 7 — WIDERSPRUCH */}
          <LegalSection
            id="widerspruch"
            title="7. Widerspruchsrecht (Art. 21 DSGVO)"
          >
            <p>
              Sie haben das Recht, aus Gründen, die sich aus Ihrer besonderen
              Situation ergeben, jederzeit gegen die Verarbeitung Ihrer
              personenbezogenen Daten Widerspruch einzulegen, sofern die
              Verarbeitung auf Art. 6 Abs. 1 lit. e oder f DSGVO beruht.
            </p>
            <h3 className="mt-2 text-base font-semibold text-text-primary">
              Wogegen können Sie konkret Widerspruch einlegen?
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Automatisiertes Matching:</strong> die automatisierte
                Vermittlung zwischen Mandant:innen und Rechtsanwält:innen
                basiert auf berechtigtem Interesse (Art. 6 Abs. 1 lit. f).
                Bei Widerspruch prüfen wir, ob zwingende Gründe vorliegen,
                die eine Fortsetzung rechtfertigen.
              </li>
              <li>
                <strong>Marketing-Benachrichtigungen:</strong> Sie können der
                Nutzung Ihrer E-Mail-Adresse oder Telefonnummer für
                Marketing-Zwecke jederzeit und ohne Angabe von Gründen
                widersprechen. Der Widerspruch kann über die
                Abmeldefunktion in jeder Marketing-Nachricht, über das
                Dashboard (Benachrichtigungseinstellungen) oder per E-Mail
                an{" "}
                <a href="mailto:[DATENSCHUTZ_EMAIL_TBD]">
                  [DATENSCHUTZ_EMAIL_TBD]
                </a>{" "}
                erfolgen.
              </li>
            </ul>
            <p>
              <strong>Hinweis:</strong> Transaktionale Benachrichtigungen
              (Buchungsbestätigungen, Terminerinnerungen, Zahlungsbelege)
              sind keine Marketing-Nachrichten und können nicht abbestellt
              werden, solange ein aktives Nutzungsverhältnis besteht.
            </p>
          </LegalSection>

          {/* 8 — WIDERRUF */}
          <LegalSection
            id="widerruf"
            title="8. Widerruf der Einwilligung (Art. 7 Abs. 3 DSGVO)"
          >
            <p>
              Soweit die Verarbeitung Ihrer Daten auf Ihrer Einwilligung
              beruht, haben Sie das Recht, diese Einwilligung{" "}
              <strong>jederzeit mit Wirkung für die Zukunft</strong> zu
              widerrufen. Der Widerruf berührt nicht die Rechtmäßigkeit der
              bis zum Widerruf erfolgten Verarbeitung.
            </p>
            <h3 className="mt-2 text-base font-semibold text-text-primary">
              Einwilligungen, die Sie widerrufen können
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Marketing-Cookies und Analytics:</strong> über den
                Cookie-Banner oder in Ihrem Browser.
              </li>
              <li>
                <strong>Newsletter / Marketing-E-Mails:</strong> über den
                Abmeldelink in jeder E-Mail oder im Dashboard.
              </li>
              <li>
                <strong>Biometrische Verifizierung (Art. 9):</strong> Sie
                können die Einwilligung zur Verarbeitung biometrischer Daten
                im Rahmen der KYC-Prüfung widerrufen. Bitte beachten Sie,
                dass ein Widerruf in der Regel zur Beendigung des
                Vendor-Verhältnisses führt, da die KYC-Prüfung für die
                Profil-Aktivierung verpflichtend ist (Details in der{" "}
                <a href="/help/datenschutz#besondere-kategorien">
                  Datenschutzerklärung
                </a>
                ).
              </li>
            </ul>
          </LegalSection>

          {/* 9 — BESCHWERDE */}
          <LegalSection
            id="beschwerde"
            title="9. Beschwerde bei der Datenschutzbehörde (Art. 77 DSGVO)"
          >
            <p>
              Unbeschadet anderweitiger Rechtsbehelfe haben Sie das Recht,
              sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren, wenn
              Sie der Ansicht sind, dass die Verarbeitung Ihrer Daten gegen
              die DSGVO oder das DSG verstößt.
            </p>
            <p>
              Die für Österreich zuständige Aufsichtsbehörde ist:
            </p>
            <address className="not-italic flex flex-col gap-0.5 rounded-lg border border-border-light bg-rect p-4">
              <strong>Österreichische Datenschutzbehörde (DSB)</strong>
              <span>Barichgasse 40–42</span>
              <span>1030 Wien</span>
              <span>Österreich</span>
              <span className="mt-2">Telefon: +43 1 52 152-0</span>
              <span>
                E-Mail:{" "}
                <a href="mailto:dsb@dsb.gv.at">dsb@dsb.gv.at</a>
              </span>
              <span>
                Website:{" "}
                <a
                  href="https://www.dsb.gv.at"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  www.dsb.gv.at
                </a>
              </span>
            </address>
            <p>
              Sie können Ihre Beschwerde auch bei einer Aufsichtsbehörde in
              dem EU-/EWR-Mitgliedstaat Ihres gewöhnlichen Aufenthalts, Ihres
              Arbeitsplatzes oder des Orts des mutmaßlichen Verstoßes
              einreichen.
            </p>
          </LegalSection>

          {/* 10 — ANTRAG STELLEN */}
          <LegalSection id="antrag-stellen" title="10. Antrag stellen">
            <p>
              Möchten Sie eines der hier beschriebenen Rechte ausüben?
              Folgen Sie dieser Anleitung:
            </p>

            <div className="space-y-4">
              {/* Step 1 */}
              <div className="flex gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-header text-xs font-semibold text-white">
                  1
                </span>
                <div>
                  <p className="font-semibold text-text-primary">
                    Prüfen Sie Ihr Dashboard
                  </p>
                  <p>
                    Viele Aktionen — wie Profildaten ändern,
                    Benachrichtigungen abschalten oder die Kontoschließung
                    beantragen — können Sie direkt im Dashboard durchführen,
                    ohne eine E-Mail zu senden.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-header text-xs font-semibold text-white">
                  2
                </span>
                <div>
                  <p className="font-semibold text-text-primary">
                    Senden Sie eine E-Mail
                  </p>
                  <p>
                    Für Anfragen, die nicht über das Dashboard möglich sind
                    (z.&nbsp;B. vollständige Datenauskunft,
                    Datenübertragbarkeit, Widerspruch gegen Matching),
                    schreiben Sie an{" "}
                    <a href="mailto:[DATENSCHUTZ_EMAIL_TBD]">
                      [DATENSCHUTZ_EMAIL_TBD]
                    </a>{" "}
                    mit dem Betreff „Datenschutzanfrage". Geben Sie Ihren
                    Namen und die bei Juravia registrierte E-Mail-Adresse an.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-header text-xs font-semibold text-white">
                  3
                </span>
                <div>
                  <p className="font-semibold text-text-primary">
                    Identitätsprüfung
                  </p>
                  <p>
                    Zum Schutz Ihrer Daten prüfen wir bei jeder Anfrage Ihre
                    Identität. In der Regel reicht die Bestätigung über die
                    registrierte E-Mail-Adresse. In Ausnahmefällen können wir
                    einen zusätzlichen Nachweis verlangen.
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-header text-xs font-semibold text-white">
                  4
                </span>
                <div>
                  <p className="font-semibold text-text-primary">
                    Bearbeitungsfrist
                  </p>
                  <p>
                    Wir bearbeiten Ihre Anfrage innerhalb{" "}
                    <strong>eines Monats</strong> ab Eingang (Art. 12 Abs. 3
                    DSGVO). In komplexen Fällen kann die Frist um weitere
                    zwei Monate verlängert werden — darüber werden Sie
                    rechtzeitig informiert.
                  </p>
                </div>
              </div>
            </div>

            {/* Contact card */}
            <div className="mt-6 rounded-xl border border-border-light bg-rect p-5">
              <p className="text-sm font-semibold text-text-primary">
                Datenschutz-Kontakt
              </p>
              <address className="mt-2 not-italic flex flex-col gap-0.5 text-sm">
                <strong>[FIRMENNAME_TBD]</strong>
                <span>— Datenschutz</span>
                <span>[ADRESSE_TBD]</span>
                <span>
                  E-Mail:{" "}
                  <a href="mailto:[DATENSCHUTZ_EMAIL_TBD]">
                    [DATENSCHUTZ_EMAIL_TBD]
                  </a>
                </span>
              </address>
            </div>
          </LegalSection>
        </div>

        {/* Disclaimer */}
        <aside
          role="note"
          className="mt-12 rounded-xl border border-border-light bg-rect p-5 text-sm text-text-secondary"
        >
          <strong className="text-text-primary">Hinweis:</strong> Diese
          Informationsseite wurde nach bestem Wissen erstellt. Für eine
          rechtsverbindliche Prüfung im Einzelfall empfehlen wir die
          Konsultation eines Rechtsanwalts.
        </aside>
      </article>
    </>
  );
}