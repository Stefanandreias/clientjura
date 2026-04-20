// app/help/(legal)/datenschutz/page.tsx
import type { Metadata } from "next";
import { LEGAL_PAGES } from "../_data/legal-nav";
import { LegalSection } from "../_components/LegalSection";
import { LegalPageToc } from "../_components/LegalPageToc";

const PAGE = LEGAL_PAGES.find((p) => p.slug === "datenschutz");

if (!PAGE) {
  throw new Error(
    "[datenschutz/page.tsx] Legal page config 'datenschutz' not found in LEGAL_PAGES."
  );
}

const SITE_URL = "https://juravia.at";
const LAST_UPDATED = "16.04.2026"; // TT.MM.JJJJ (de-AT)
const LAST_UPDATED_ISO = "2026-04-16";

export const metadata: Metadata = {
  title: "Datenschutzerklärung & Cookies",
  description: PAGE.description,
  alternates: { canonical: `${SITE_URL}${PAGE.href}` },
  openGraph: {
    title: "Datenschutzerklärung & Cookies | Juravia",
    description: PAGE.description,
    url: `${SITE_URL}${PAGE.href}`,
    locale: "de_AT",
    type: "article",
  },
  robots: { index: true, follow: true },
};

const privacyJsonLd = {
  "@context": "https://schema.org",
  "@type": "PrivacyPolicy",
  "@id": `${SITE_URL}${PAGE.href}#privacypolicy`,
  name: "Datenschutzerklärung Juravia",
  url: `${SITE_URL}${PAGE.href}`,
  inLanguage: "de-AT",
  dateModified: LAST_UPDATED_ISO,
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export default function DatenschutzPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(privacyJsonLd) }}
      />

      <article className="max-w-3xl">
        {/* Article header */}
        <header className="mb-8 border-b border-border pb-6">
          <h1 className="text-3xl font-semibold tracking-tight text-text-primary lg:text-[2.25rem]">
            Datenschutzerklärung &amp; Cookies
          </h1>
          <p className="mt-3 text-sm text-placeholder">
            Zuletzt aktualisiert am{" "}
            <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED}</time>
          </p>
        </header>

        {/* Mobile ToC */}
        <LegalPageToc anchors={PAGE!.anchors} />

        {/* Intro */}
        <p className="mb-10 text-base leading-relaxed text-text-secondary">
          Der Schutz Ihrer personenbezogenen Daten ist uns ein besonderes
          Anliegen. Diese Datenschutzerklärung informiert Sie gemäß
          Art. 13 und Art. 14 DSGVO sowie § 24 DSG über die Verarbeitung
          Ihrer personenbezogenen Daten im Rahmen der Nutzung der Plattform{" "}
          <strong>Juravia</strong> (juravia.at), einem Online-Marktplatz
          zur Vermittlung von Rechtsanwältinnen und Rechtsanwälten in
          Österreich.
        </p>

        <div className="space-y-12">
          {/* 1 */}
          <LegalSection id="verantwortlicher" title="1. Verantwortlicher">
            <p>
              Verantwortlicher im Sinne der Datenschutz-Grundverordnung
              (DSGVO) und des österreichischen Datenschutzgesetzes (DSG) ist:
            </p>
            <address className="not-italic flex flex-col gap-0.5 rounded-lg border border-border-light bg-rect p-4">
              <strong>[FIRMENNAME_TBD]</strong>
              <span>[ADRESSE_TBD]</span>
              <span>Österreich</span>
              <span className="mt-2">Firmenbuchnummer: [FIRMENBUCHNUMMER_TBD]</span>
              <span>UID-Nummer: [UID_TBD]</span>
              <span className="mt-2">
                Telefon: <a href="tel:[TELEFON_TBD]">[TELEFON_TBD]</a>
              </span>
              <span>
                E-Mail: <a href="mailto:[EMAIL_TBD]">[EMAIL_TBD]</a>
              </span>
            </address>
          </LegalSection>

          {/* 2 — DATENERHEBUNG (+ IBAN/Bank Statement) */}
          <LegalSection
            id="datenerhebung"
            title="2. Erhebung personenbezogener Daten"
          >
            <p>
              Wir erheben personenbezogene Daten, die Sie uns im Rahmen der
              Nutzung unserer Plattform aktiv bereitstellen, sowie Daten, die
              automatisch bei der Nutzung unserer Dienste anfallen.
            </p>
            <p>
              <strong>Bei der Registrierung als Mandant:in:</strong> Vor- und
              Nachname, E-Mail-Adresse, Telefonnummer, Passwort (verschlüsselt
              gespeichert).
            </p>
            <p>
              <strong>Bei der Registrierung als Rechtsanwält:in (Vendor):</strong>{" "}
              zusätzlich Kanzleiname, Anschrift, Rechtsanwaltskammer-Eintrag,
              Fachgebiete, Profilbild, UID-Nummer und Rechnungsdaten.
            </p>
            <p>
              <strong>Im Rahmen der Identitätsprüfung (KYC):</strong>{" "}
              für Rechtsanwält:innen wird eine Identitätsprüfung über{" "}
              <strong>Stripe Identity</strong> durchgeführt. Dabei werden ein
              amtlicher Lichtbildausweis sowie ein Selfie zur biometrischen
              Abgleichung (<em>Selfie-Matching</em>) verarbeitet. Details
              siehe Abschnitt 6.
            </p>
            <p>
              <strong>Zur Bankverbindungs­verifizierung (IBAN-Prüfung):</strong>{" "}
              Rechtsanwält:innen laden zur Bestätigung ihrer IBAN einen
              aktuellen <strong>Kontoauszug (Bank Statement)</strong> hoch.
              Dieses Dokument wird verschlüsselt auf <strong>AWS S3
              (Region Frankfurt / EU)</strong> gespeichert und ausschließlich
              durch autorisierte Administrator:innen manuell im Rahmen der
              finanziellen Compliance-Prüfung eingesehen.
            </p>
            <p>
              <strong>Bei der Einreichung eines Rechtsfalls (Booking):</strong>{" "}
              Beschreibung des Sachverhalts, Rechtsgebiet, hochgeladene
              Dokumente sowie weitere freiwillige Angaben. Booking-Daten
              werden automatisiert an das Dashboard der zuständigen
              Rechtsanwält:in übermittelt.
            </p>
            <p>
              <strong>Bei Kommunikation und Videoberatung:</strong>{" "}
              Nachrichten- und Chatinhalte, Zeitstempel sowie Metadaten von
              Videogesprächen (siehe Abschnitt 5 — Daily.co).
            </p>
            <p>
              <strong>Bei Bewertungen:</strong> abgegebene Bewertungstexte,
              Sternebewertung, Zeitstempel sowie die Verknüpfung mit dem
              Nutzerkonto (siehe Abschnitt 7).
            </p>
            <p>
              <strong>Automatisch erhobene Daten:</strong> IP-Adresse,
              Browsertyp, Betriebssystem, Referrer-URL, Zugriffszeitpunkt
              und Gerätekennungen (Server-Logfiles).
            </p>
          </LegalSection>

          {/* 3 */}
          <LegalSection
            id="verarbeitungszwecke"
            title="3. Zwecke der Verarbeitung"
          >
            <p>
              Wir verarbeiten Ihre personenbezogenen Daten zu folgenden
              Zwecken:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                Bereitstellung und Betrieb der Plattform (Registrierung,
                Login, Profilverwaltung).
              </li>
              <li>
                Automatisierte Vermittlung zwischen Mandant:innen und
                Rechtsanwält:innen (Matching, Suche, Übermittlung von
                Booking-Daten in das Anwalts-Dashboard).
              </li>
              <li>
                Identitätsprüfung (KYC) der Rechtsanwält:innen inklusive
                biometrischer Verifizierung zur Betrugsprävention und zur
                Erfüllung geldwäscherechtlicher Verpflichtungen.
              </li>
              <li>
                Verifizierung der Bankverbindung zur sicheren Auszahlung
                von Honoraren.
              </li>
              <li>
                Abwicklung von Zahlungen über Stripe im{" "}
                <strong>Treuhandmodell (Escrow)</strong>.
              </li>
              <li>
                Versand transaktionaler E-Mails und SMS-Benachrichtigungen
                (Bestätigungen, Terminerinnerungen).
              </li>
              <li>
                Zustellung von In-App- und Push-Benachrichtigungen in
                Echtzeit.
              </li>
              <li>
                Durchführung der Online-Kommunikation und Videoberatung
                (ohne Inhaltsaufzeichnung).
              </li>
              <li>
                Darstellung von Standorten und Kartenmaterial (Mapbox).
              </li>
              <li>
                Transparente Darstellung von Bewertungen gemäß{" "}
                <em>EU-Omnibus-Richtlinie</em>.
              </li>
              <li>
                Kundenservice, Beantwortung von Anfragen und
                Beschwerde­management.
              </li>
              <li>
                Sicherheit, Betrugsprävention und Gewährleistung des
                technischen Betriebs.
              </li>
              <li>
                Erfüllung rechtlicher Verpflichtungen (z.&nbsp;B.
                Aufbewahrungs­pflichten nach UGB und BAO).
              </li>
            </ul>
          </LegalSection>

          {/* 4 */}
          <LegalSection id="rechtsgrundlagen" title="4. Rechtsgrundlagen">
            <p>
              Die Verarbeitung Ihrer personenbezogenen Daten erfolgt auf
              Grundlage:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Art. 6 Abs. 1 lit. a DSGVO</strong> — Einwilligung
                (Marketing-Cookies, Newsletter).
              </li>
              <li>
                <strong>Art. 6 Abs. 1 lit. b DSGVO</strong> —
                Vertrags­erfüllung oder vorvertragliche Maßnahmen
                (Nutzungsvertrag, Booking-Abwicklung).
              </li>
              <li>
                <strong>Art. 6 Abs. 1 lit. c DSGVO</strong> — Erfüllung
                rechtlicher Verpflichtungen (steuerliche Aufbewahrungs­pflichten,
                geldwäscherechtliche KYC-Pflichten).
              </li>
              <li>
                <strong>Art. 6 Abs. 1 lit. f DSGVO</strong> — berechtigte
                Interessen (Sicherheit der Plattform, Betrugsprävention,
                Kartenanzeige, technische Analyse).
              </li>
              <li>
                <strong>Art. 9 Abs. 2 lit. a DSGVO</strong> — ausdrückliche
                Einwilligung für die Verarbeitung biometrischer Daten im
                Rahmen der KYC-Prüfung.
              </li>
            </ul>
          </LegalSection>

          {/* 5 — EMPFÄNGER */}
          <LegalSection id="empfaenger" title="5. Empfänger der Daten (Auftragsverarbeiter)">
            <p>
              Ihre personenbezogenen Daten werden grundsätzlich vertraulich
              behandelt. Für den Betrieb der Plattform setzen wir sorgfältig
              ausgewählte Dienstleister ein, mit denen wir
              Auftragsverarbeitungs­verträge gemäß Art. 28 DSGVO abgeschlossen
              haben.
            </p>

            <h3 className="mt-2 text-base font-semibold text-text-primary">
              Rechtsanwält:innen
            </h3>
            <p>
              Bei Einreichung eines Falles werden Ihre Booking-Daten
              (Kontaktdaten, Sachverhalt, hochgeladene Dokumente)
              automatisiert an das Dashboard der zuständigen Rechtsanwält:in
              übermittelt.
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              Hosting — Microsoft Azure
            </h3>
            <p>
              <strong>Microsoft Ireland Operations Ltd.</strong>, One
              Microsoft Place, Dublin 18, Irland. Sämtliche Anwendungs- und
              Datenbankdienste werden in der Region{" "}
              <strong>„Germany West Central" (Frankfurt)</strong> betrieben.
              Die Verarbeitung findet innerhalb des EWR statt.
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              Dokumentenspeicherung — AWS S3
            </h3>
            <p>
              <strong>Amazon Web Services EMEA SARL</strong>, 38 Avenue
              John F. Kennedy, L-1855 Luxemburg. Hochgeladene Dokumente
              (Fall-Unterlagen, Bank Statements, Ausweis-Uploads sofern
              außerhalb von Stripe Identity) werden in der{" "}
              <strong>Region Frankfurt (EU)</strong> gespeichert und mittels{" "}
              <em>Server-Side Encryption (SSE-S3 / SSE-KMS)</em> verschlüsselt.
              Der Zugriff auf Bank Statements erfolgt ausschließlich manuell
              durch autorisierte Administrator:innen im Rahmen der
              Compliance-Prüfung.
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              E-Mail- und SMS-Versand — SendGrid / Twilio
            </h3>
            <p>
              <strong>Twilio Inc.</strong>, 101 Spear Street, San Francisco,
              CA 94105, USA (Muttergesellschaft von SendGrid). Wir nutzen
              SendGrid für transaktionale E-Mails und Twilio für{" "}
              <strong>SMS-Benachrichtigungen</strong> (Bestätigungen und
              Erinnerungen zu Terminen). Verarbeitet werden E-Mail-Adresse,
              Telefonnummer sowie der Nachrichteninhalt.
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              In-App- und Push-Benachrichtigungen — Pusher
            </h3>
            <p>
              <strong>Pusher Ltd.</strong>, 28 Scrutton Street, London
              EC2A 4RP, Vereinigtes Königreich. Pusher wird für die{" "}
              <strong>Echtzeit-Zustellung von In-App- und
              Push-Benachrichtigungen</strong>, Anwesenheitsstatus und
              Chat-Events eingesetzt. Zur technischen Zustellung der
              Nachrichten werden dabei <strong>IP-Adresse und
              Sitzungs­metadaten</strong> verarbeitet.
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              Videoberatung — Daily.co
            </h3>
            <p>
              <strong>Daily Co.</strong>, 447 Sutter Street, Suite 405 #542,
              San Francisco, CA 94108, USA. Für die Durchführung von
              Videoberatungen nutzen wir Daily.co. Dabei werden{" "}
              <strong>Metadaten</strong> (IP-Adresse, Gesprächsdauer,
              technische Verbindungsparameter) verarbeitet.{" "}
              <strong>
                Juravia zeichnet die Audio- oder Videoinhalte der
                Konsultationen nicht auf.
              </strong>
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              Kartenmaterial — Mapbox
            </h3>
            <p>
              <strong>Mapbox Inc.</strong>, 740 15th Street NW, 5th Floor,
              Washington, DC 20005, USA. Für die Darstellung von Standorten
              (insbesondere Kanzleiadressen) nutzen wir Mapbox. Beim Laden
              der Karten wird Ihre <strong>IP-Adresse</strong> an Mapbox
              übertragen und kann zudem ein Cookie gesetzt werden. Die
              Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f
              DSGVO (berechtigtes Interesse) sowie — für das Setzen des
              Cookies — auf Grundlage Ihrer Einwilligung gemäß{" "}
              <strong>§ 165 Abs. 3 TKG 2021</strong>.
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              Zahlungsabwicklung — Stripe (Treuhandmodell / Escrow)
            </h3>
            <p>
              <strong>Stripe Payments Europe, Ltd.</strong>, 1 Grand Canal
              Street Lower, Grand Canal Dock, Dublin, Irland. Zahlungen
              werden im <strong>Treuhandmodell (Escrow)</strong> abgewickelt:
              Die Zahlung des Mandanten wird von Stripe treuhändisch
              verwahrt und erst{" "}
              <strong>
                automatisch 2&nbsp;Stunden nach Abschluss der Konsultation
              </strong>{" "}
              an die Rechtsanwält:in freigegeben. Dadurch wird
              sichergestellt, dass der Transfer an die Rechtsanwält:in erst
              nach Erbringung der Leistung erfolgt. Verarbeitet werden u.&nbsp;a.
              Name, Rechnungsadresse, Zahlungsdaten und
              Transaktionsinformationen.
            </p>
            <p className="rounded-lg border border-border-light bg-rect p-4 text-sm">
              <strong className="text-text-primary">Hinweis zur Rechnungsstellung:</strong>{" "}
              Die Rechnung für die erbrachte Rechtsdienstleistung wird von
              der Rechtsanwält:in <strong>direkt</strong> an den Mandanten
              ausgestellt. Juravia ist nicht Vertragspartei des
              Mandatsverhältnisses und tritt nicht als Rechnungsaussteller
              auf.
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              Identitätsprüfung — Stripe Identity
            </h3>
            <p>
              Für das KYC-Verfahren der Rechtsanwält:innen nutzen wir{" "}
              <strong>Stripe Identity</strong> (erbracht durch Stripe
              Payments Europe, Ltd., Irland, sowie Stripe, Inc., USA).
              Verarbeitet werden Ausweisdokumente und{" "}
              <strong>biometrische Daten (Selfie-Matching)</strong>.
              Ausführliche Informationen finden Sie in Abschnitt 6.
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              Weitere Empfänger
            </h3>
            <p>
              Steuerberatung, Wirtschaftsprüfung und Behörden — soweit
              gesetzlich vorgeschrieben.
            </p>
          </LegalSection>

          {/* 6 — NEW: BESONDERE KATEGORIEN (Art. 9) */}
          <LegalSection
            id="besondere-kategorien"
            title="6. Besondere Kategorien personenbezogener Daten (Art. 9 DSGVO)"
          >
            <p>
              Für die Registrierung und Verifizierung von Rechtsanwält:innen
              (Vendors) auf der Plattform ist ein{" "}
              <strong>KYC-Verfahren (Know Your Customer)</strong>{" "}
              verpflichtend. Dieses wird über{" "}
              <strong>Stripe Identity</strong> durchgeführt und umfasst:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Dokumentenprüfung:</strong> Prüfung der Echtheit
                eines amtlichen Lichtbildausweises (Reisepass, Personalausweis
                oder Führerschein).
              </li>
              <li>
                <strong>Biometrische Verifizierung (Selfie-Matching):</strong>{" "}
                automatisierter Abgleich des hochgeladenen Selfies mit dem
                Lichtbild des Ausweises mittels Gesichtserkennungs­technologie.
                Hierbei werden <strong>biometrische Daten</strong> im Sinne
                des Art. 9 Abs. 1 DSGVO verarbeitet.
              </li>
            </ul>
            <p>
              <strong>Rechtsgrundlage:</strong> Die Verarbeitung
              biometrischer Daten erfolgt ausschließlich auf Grundlage Ihrer{" "}
              <strong>ausdrücklichen Einwilligung</strong> gemäß{" "}
              <strong>Art. 9 Abs. 2 lit. a DSGVO</strong>. Ohne diese
              Einwilligung kann die Registrierung als Rechtsanwält:in nicht
              abgeschlossen werden.
            </p>
            <p>
              <strong>Zweck:</strong> Prävention von Betrug und
              Identitätsdiebstahl, Schutz der Mandant:innen sowie Einhaltung
              geldwäscherechtlicher Vorgaben.
            </p>
            <p>
              <strong>Speicherung &amp; Weitergabe:</strong> Die biometrischen
              Daten werden ausschließlich durch Stripe Identity verarbeitet
              und{" "}
              <strong>
                nicht von Juravia selbst dauerhaft gespeichert
              </strong>
              . Juravia erhält lediglich das Ergebnis der Prüfung (bestanden
              / nicht bestanden) sowie nicht-biometrische Referenzdaten zur
              Dokumentation. Die Speicherdauer bei Stripe richtet sich nach
              den{" "}
              <a
                href="https://stripe.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
              >
                Datenschutz­bestimmungen von Stripe
              </a>
              .
            </p>
            <p>
              <strong>Widerruf:</strong> Die erteilte Einwilligung kann
              jederzeit mit Wirkung für die Zukunft widerrufen werden. Der
              Widerruf führt in der Regel zur Beendigung des
              Vendor-Verhältnisses, da die KYC-Prüfung gesetzlich erforderlich
              ist.
            </p>
          </LegalSection>

          {/* 7 — NEW: BEWERTUNGEN (Omnibus) */}
          <LegalSection
            id="bewertungen"
            title="7. Bewertungen & Transparenz (EU-Omnibus)"
          >
            <p>
              Juravia bietet Nutzer:innen die Möglichkeit, Rechtsanwält:innen
              zu bewerten. In Umsetzung der{" "}
              <strong>Richtlinie (EU) 2019/2161 (Omnibus-Richtlinie)</strong>{" "}
              sowie der österreichischen Bestimmungen gegen unlauteren
              Wettbewerb informieren wir transparent darüber, wie Bewertungen
              erhoben, geprüft und angezeigt werden.
            </p>

            <h3 className="mt-2 text-base font-semibold text-text-primary">
              Zwei Arten von Bewertungen
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Verifizierte Bewertungen („Verified"):</strong>{" "}
                werden <strong>automatisch</strong> nach einer{" "}
                <strong>kostenpflichtigen und abgeschlossenen</strong>{" "}
                Konsultation generiert. Die Plattform stellt dabei sicher,
                dass tatsächlich eine Dienstleistung in Anspruch genommen
                wurde.
              </li>
              <li>
                <strong>Direkte Bewertungen („Direkt"):</strong> können
                darüber hinaus direkt auf dem Profil abgegeben werden, ohne
                dass eine Konsultation auf der Plattform stattgefunden hat.
                Solche Bewertungen werden entsprechend gekennzeichnet.
              </li>
            </ul>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              Moderation
            </h3>
            <p>
              Alle Bewertungen unterliegen einer{" "}
              <strong>manuellen Moderation</strong> durch Juravia vor der
              Veröffentlichung. Geprüft wird insbesondere die Einhaltung
              unserer Bewertungsrichtlinien (kein beleidigender,
              diskriminierender, irreführender oder rechtswidriger Inhalt).
              Die Moderation dient ausschließlich der Wahrung eines
              professionellen, seriösen Umfelds und der Einhaltung
              gesetzlicher Vorgaben. Bewertungen werden{" "}
              <strong>nicht aufgrund ihrer inhaltlichen Bewertung</strong>{" "}
              (positiv/negativ) ausgeschlossen.
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              Verarbeitete Daten
            </h3>
            <p>
              Bewertungstext, Sternebewertung, Art der Bewertung (Verified /
              Direkt), Zeitstempel, Verknüpfung mit dem Nutzerkonto. Die
              Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. b
              DSGVO (Vertrag) sowie Art. 6 Abs. 1 lit. f DSGVO (berechtigtes
              Interesse an transparenter Marktplatz­information).
            </p>
          </LegalSection>

          {/* 8 — SPEICHERDAUER */}
          <LegalSection id="speicherdauer" title="8. Speicherdauer">
            <p>
              Wir speichern personenbezogene Daten nur so lange, wie dies für
              die genannten Zwecke erforderlich ist oder gesetzliche
              Aufbewahrungs­pflichten bestehen:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Profildaten (Mandant:innen und Rechtsanwält:innen):</strong>{" "}
                für die Dauer des Nutzungs­verhältnisses. Nach Schließung des
                Kontos (Antrag über das Dashboard) werden die Profildaten{" "}
                <strong>2 Jahre</strong> nach Kontoschließung vollständig
                gelöscht, sofern keine gesetzlichen Aufbewahrungs­pflichten
                entgegenstehen.
              </li>
              <li>
                <strong>KYC-Ergebnisse (ohne biometrische Rohdaten):</strong>{" "}
                werden zur Erfüllung geldwäscherechtlicher Pflichten für die
                gesetzlich vorgesehene Dauer aufbewahrt. Die biometrischen
                Rohdaten selbst werden von Juravia nicht dauerhaft gespeichert
                (siehe Abschnitt 6).
              </li>
              <li>
                <strong>Bank Statements (IBAN-Verifizierung):</strong>{" "}
                werden nach erfolgreicher Prüfung nur so lange aufbewahrt,
                wie dies für Compliance- und Buchhaltungs­zwecke erforderlich
                ist, längstens jedoch entsprechend der Fristen nach § 132 BAO.
              </li>
              <li>
                <strong>Finanz- und Rechnungsdaten:</strong>{" "}
                <strong>7 Jahre</strong> gemäß <strong>§ 132 BAO</strong>{" "}
                und § 212 UGB.
              </li>
              <li>
                <strong>Bewertungen:</strong> bleiben grundsätzlich für die
                Dauer der aktiven Profile der bewerteten Rechtsanwält:innen
                sichtbar. Bei Kontoschließung werden sie anonymisiert oder
                gelöscht.
              </li>
              <li>
                <strong>Kommunikations­inhalte (Chat, Nachrichten):</strong>{" "}
                in der Regel 3 Jahre nach Abschluss des Mandats.
              </li>
              <li>
                <strong>Hochgeladene Dokumente (AWS S3):</strong> für die
                Dauer des Mandats zuzüglich gesetzlicher Aufbewahrungs­fristen.
              </li>
              <li>
                <strong>Server-Logfiles:</strong> 14 Tage, danach automatische
                Anonymisierung oder Löschung.
              </li>
              <li>
                <strong>Cookies:</strong> siehe Abschnitt 9.
              </li>
            </ul>
          </LegalSection>

          {/* 9 — COOKIES */}
          <LegalSection id="cookies" title="9. Cookies & Tracking">
            <p>
              Wir verwenden Cookies und vergleichbare Technologien, um den
              Betrieb der Plattform zu ermöglichen, Ihre Nutzung zu analysieren
              und – soweit Sie eingewilligt haben – personalisierte Inhalte
              bereitzustellen.
            </p>
            <p>
              <strong>Technisch notwendige Cookies</strong> werden auf
              Grundlage von Art. 6 Abs. 1 lit. f DSGVO bzw.{" "}
              <strong>§ 165 Abs. 3 TKG 2021</strong> eingesetzt und benötigen
              keine Einwilligung. <strong>Funktionale und Marketing-Cookies</strong>{" "}
              werden nur nach Ihrer ausdrücklichen Einwilligung (Art. 6
              Abs. 1 lit. a DSGVO) gesetzt.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-2 pr-4 font-semibold text-text-primary">Name</th>
                    <th className="py-2 pr-4 font-semibold text-text-primary">Zweck</th>
                    <th className="py-2 pr-4 font-semibold text-text-primary">Anbieter</th>
                    <th className="py-2 font-semibold text-text-primary">Speicherdauer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light">
                  <tr>
                    <td className="py-3 pr-4 align-top"><code>juravia_session</code></td>
                    <td className="py-3 pr-4 align-top">Sitzungs­verwaltung, Login</td>
                    <td className="py-3 pr-4 align-top">Juravia (technisch)</td>
                    <td className="py-3 align-top">Sitzung</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top"><code>refresh_token</code></td>
                    <td className="py-3 pr-4 align-top">Authentifizierung</td>
                    <td className="py-3 pr-4 align-top">Juravia (technisch)</td>
                    <td className="py-3 align-top">30 Tage</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top"><code>cookie_consent</code></td>
                    <td className="py-3 pr-4 align-top">Speicherung Ihrer Einwilligung</td>
                    <td className="py-3 pr-4 align-top">Juravia (technisch)</td>
                    <td className="py-3 align-top">12 Monate</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top"><code>__stripe_mid</code></td>
                    <td className="py-3 pr-4 align-top">Betrugsprävention Zahlung</td>
                    <td className="py-3 pr-4 align-top">Stripe (funktional)</td>
                    <td className="py-3 align-top">12 Monate</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top"><code>mapbox_*</code></td>
                    <td className="py-3 pr-4 align-top">Darstellung von Kartenmaterial</td>
                    <td className="py-3 pr-4 align-top">Mapbox (funktional)</td>
                    <td className="py-3 align-top">bis 12 Monate</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 align-top"><code>_ga</code></td>
                    <td className="py-3 pr-4 align-top">Reichweiten­messung (optional)</td>
                    <td className="py-3 pr-4 align-top">Google (Marketing)</td>
                    <td className="py-3 align-top">24 Monate</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p>
              Sie können Ihre Cookie-Einstellungen jederzeit über den
              Cookie-Banner oder in Ihrem Browser anpassen.
            </p>
          </LegalSection>

          {/* 10 — DRITTLAND */}
          <LegalSection id="drittland" title="10. Drittlandübermittlung">
            <p>
              Einige unserer Dienstleister haben ihren Sitz oder verarbeiten
              Daten (auch) außerhalb des Europäischen Wirtschaftsraums (EWR).
              Dies betrifft insbesondere:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Twilio / SendGrid</strong> (USA) — E-Mail- und
                SMS-Versand.
              </li>
              <li>
                <strong>Daily.co</strong> (USA) — Videoberatung
                (Metadaten­verarbeitung).
              </li>
              <li>
                <strong>Mapbox</strong> (USA) — Kartenmaterial.
              </li>
              <li>
                <strong>Stripe</strong> (USA / Irland) — Zahlungsabwicklung
                und Stripe Identity (KYC inkl. biometrischer Verifizierung).
              </li>
              <li>
                <strong>Pusher</strong> (Vereinigtes Königreich) —
                Echtzeit-Benachrichtigungen.
              </li>
            </ul>
            <p>
              In solchen Fällen stellen wir ein angemessenes
              Datenschutzniveau sicher durch:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Angemessenheits­beschlüsse</strong> der Europäischen
                Kommission (<em>EU-US Data Privacy Framework</em> für
                zertifizierte US-Unternehmen; Angemessenheits­beschluss für
                das Vereinigte Königreich).
              </li>
              <li>
                <strong>Standardvertrags­klauseln (SCCs)</strong> gemäß
                Art. 46 DSGVO.
              </li>
              <li>
                <strong>Zusätzliche technische und organisatorische
                Maßnahmen</strong> (Transport- und serverseitige
                Verschlüsselung).
              </li>
            </ul>
          </LegalSection>

          {/* 11 — BETROFFENENRECHTE */}
          <LegalSection id="betroffenenrechte" title="11. Betroffenenrechte">
            <p>
              Ihnen stehen unter den Voraussetzungen der DSGVO folgende Rechte
              zu: Auskunft (Art. 15), Berichtigung (Art. 16), Löschung
              (Art. 17), Einschränkung der Verarbeitung (Art. 18),
              Datenübertragbarkeit (Art. 20), Widerspruch (Art. 21) sowie
              Widerruf einer Einwilligung (Art. 7 Abs. 3 bzw. Art. 9 Abs. 2
              lit. a DSGVO).
            </p>
            <p>
              Eine ausführliche Darstellung dieser Rechte und ein Formular
              zur Ausübung finden Sie unter{" "}
              <a href="/help/gdpr">Datenschutzrechte (DSGVO)</a>.
            </p>
            <p>
              Sie haben zudem das Recht, sich bei der österreichischen
              Datenschutzbehörde zu beschweren:{" "}
              <a
                href="https://www.dsb.gv.at"
                target="_blank"
                rel="noopener noreferrer"
              >
                www.dsb.gv.at
              </a>
              .
            </p>
          </LegalSection>

          {/* 12 — DATENSICHERHEIT */}
          <LegalSection id="datensicherheit" title="12. Datensicherheit">
            <p>
              Wir treffen technische und organisatorische Maßnahmen nach dem
              Stand der Technik, um Ihre personenbezogenen Daten vor
              Manipulation, Verlust, Zerstörung oder unberechtigtem Zugriff
              zu schützen (Art. 32 DSGVO).
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Transportverschlüsselung:</strong> ausschließlich
                TLS/SSL (HTTPS, mindestens TLS 1.2).
              </li>
              <li>
                <strong>Verschlüsselung ruhender Daten:</strong> AWS S3{" "}
                <em>Server-Side Encryption (SSE-S3 / SSE-KMS)</em> für
                hochgeladene Dokumente und Bank Statements.
              </li>
              <li>
                <strong>Passwortschutz:</strong> moderne kryptografische
                Hash-Verfahren (z.&nbsp;B. bcrypt / Argon2).
              </li>
              <li>
                <strong>Zugriffs- und Berechtigungs­konzept:</strong>{" "}
                rollenbasierter Zugriff, Protokollierung, manueller
                Administrator­zugriff auf sensible Dokumente nur im Rahmen
                der Compliance-Prüfung.
              </li>
              <li>
                <strong>Infrastruktur:</strong> Betrieb auf zertifizierten
                Cloud-Plattformen (Microsoft Azure Frankfurt, AWS Frankfurt)
                innerhalb der EU.
              </li>
              <li>
                <strong>Regelmäßige Überprüfung</strong> der Sicherheits­maßnahmen
                und Anpassung an den Stand der Technik.
              </li>
            </ul>
          </LegalSection>

          {/* 13 — KONTAKT */}
          <LegalSection id="kontakt-datenschutz" title="13. Kontakt Datenschutz">
            <p>
              Für Fragen oder Anliegen zum Datenschutz erreichen Sie uns
              unter:
            </p>
            <address className="not-italic flex flex-col gap-0.5 rounded-lg border border-border-light bg-rect p-4">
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
          </LegalSection>
        </div>

        {/* Disclaimer */}
        <aside
          role="note"
          className="mt-12 rounded-xl border border-border-light bg-rect p-5 text-sm text-text-secondary"
        >
          <strong className="text-text-primary">Hinweis:</strong> Diese
          Datenschutzerklärung wurde nach bestem Wissen erstellt. Für eine
          rechtsverbindliche Prüfung im Einzelfall empfehlen wir die
          Konsultation eines Rechtsanwalts.
        </aside>
      </article>
    </>
  );
}