// app/help/(legal)/agb/page.tsx
import type { Metadata } from "next";
import { LEGAL_PAGES } from "../_data/legal-nav";
import { LegalSection } from "../_components/LegalSection";
import { LegalPageToc } from "../_components/LegalPageToc";

const PAGE = LEGAL_PAGES.find((p) => p.slug === "agb");

if (!PAGE) {
  throw new Error(
    "[agb/page.tsx] Legal page config 'agb' not found in LEGAL_PAGES."
  );
}

const SITE_URL = "https://juravia.at";
const LAST_UPDATED = "16.04.2026"; // TT.MM.JJJJ (de-AT)
const LAST_UPDATED_ISO = "2026-04-16";

export const metadata: Metadata = {
  title: "Allgemeine Geschäftsbedingungen",
  description: PAGE.description,
  alternates: { canonical: `${SITE_URL}${PAGE.href}` },
  openGraph: {
    title: "Allgemeine Geschäftsbedingungen | Juravia",
    description: PAGE.description,
    url: `${SITE_URL}${PAGE.href}`,
    locale: "de_AT",
    type: "article",
  },
  robots: { index: true, follow: true },
};

const agbJsonLd = {
  "@context": "https://schema.org",
  "@type": "TermsOfService",
  "@id": `${SITE_URL}${PAGE.href}#termsofservice`,
  name: "Allgemeine Geschäftsbedingungen Juravia",
  url: `${SITE_URL}${PAGE.href}`,
  inLanguage: "de-AT",
  dateModified: LAST_UPDATED_ISO,
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export default function AgbPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(agbJsonLd) }}
      />

      <article className="max-w-3xl">
        {/* Article header */}
        <header className="mb-8 border-b border-border pb-6">
          <h1 className="text-3xl font-semibold tracking-tight text-text-primary lg:text-[2.25rem]">
            Allgemeine Geschäftsbedingungen (AGB)
          </h1>
          <p className="mt-3 text-sm text-placeholder">
            Zuletzt aktualisiert am{" "}
            <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED}</time>
          </p>
        </header>

        {/* Mobile ToC */}
        <LegalPageToc anchors={PAGE!.anchors} />

        {/* Intro */}
        <div className="mb-10 space-y-3 text-base leading-relaxed text-text-secondary">
          <p>
            Diese Allgemeinen Geschäftsbedingungen regeln die Nutzung der
            Online-Plattform <strong>Juravia</strong> (juravia.at), einem von{" "}
            <strong>[FIRMENNAME_TBD]</strong> betriebenen digitalen Marktplatz
            zur Vermittlung von Rechtsanwältinnen und Rechtsanwälten in
            Österreich. Die AGB gelten für zwei getrennte Vertragsverhältnisse:
          </p>
          <p>
            <strong>(a) B2B</strong> — das Vertragsverhältnis zwischen Juravia
            und Rechtsanwält:innen (nachfolgend „Rechtsanwält:innen" oder
            „Vendor") zur Nutzung der Plattform als technisches Verzeichnis und
            SaaS-Dienst;
          </p>
          <p>
            <strong>(b) B2C</strong> — das Vertragsverhältnis zwischen Juravia
            und Mandant:innen (nachfolgend „Mandant:innen" oder „Kund:in") zur
            Nutzung der Plattform und der Zahlungsabwicklung im Treuhandmodell.
          </p>
        </div>

        <div className="space-y-12">
          {/* 1 */}
          <LegalSection
            id="geltungsbereich"
            title="1. Geltungsbereich & Vertragspartner"
          >
            <p>
              <strong>1.1 Betreiber der Plattform</strong>
            </p>
            <address className="not-italic flex flex-col gap-0.5 rounded-lg border border-border-light bg-rect p-4">
              <strong>[FIRMENNAME_TBD]</strong>
              <span>[ADRESSE_TBD]</span>
              <span>Österreich</span>
              <span className="mt-2">Firmenbuchnummer: [FIRMENBUCHNUMMER_TBD]</span>
              <span>UID-Nummer: [UID_TBD]</span>
              <span>Aufsichtsbehörde: [AUFSICHTSBEHOERDE_TBD]</span>
              <span className="mt-2">
                E-Mail: <a href="mailto:[EMAIL_TBD]">[EMAIL_TBD]</a>
              </span>
              <span>
                Telefon: <a href="tel:[TELEFON_TBD]">[TELEFON_TBD]</a>
              </span>
            </address>
            <p>
              <strong>1.2 Anwendungsbereich</strong> — Diese AGB gelten für
              jede Nutzung der Plattform juravia.at durch Rechtsanwält:innen
              und Mandant:innen. Abweichende Bedingungen der Nutzer:innen
              werden nur wirksam, wenn Juravia ihnen ausdrücklich schriftlich
              zustimmt.
            </p>
            <p>
              <strong>1.3 Verbraucher:innen &amp; Unternehmer:innen</strong> —
              Verbraucher:in im Sinne dieser AGB ist, wer den Vertrag zu
              Zwecken abschließt, die überwiegend weder ihrer gewerblichen
              noch ihrer selbständigen beruflichen Tätigkeit zugerechnet
              werden können (§ 1 KSchG). Rechtsanwält:innen handeln in ihrer
              Funktion als Vendor stets als Unternehmer:innen.
            </p>
            <p>
              <strong>1.4 Informationspflichten</strong> — Die Informationen
              gemäß § 5 E-Commerce-Gesetz (ECG), § 63 Gewerbeordnung und § 14
              Unternehmensgesetzbuch (UGB) sind unter Abschnitt 1.1 sowie im{" "}
              <a href="/impressum">Impressum</a> abrufbar.
            </p>
          </LegalSection>

          {/* 2 */}
          <LegalSection
            id="leistungsbeschreibung"
            title="2. Leistungsbeschreibung"
          >
            <p>
              <strong>2.1 Rolle von Juravia</strong> — Juravia betreibt eine
              Online-Plattform zur Vermittlung von Rechtsanwält:innen. Die
              Leistungen von Juravia umfassen insbesondere:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                Bereitstellung eines digitalen Profils und Buchungs­systems
                für Rechtsanwält:innen;
              </li>
              <li>
                Ermöglichung der Kontaktaufnahme, Terminbuchung und
                Videoberatung zwischen Mandant:innen und Rechtsanwält:innen;
              </li>
              <li>
                Zahlungsabwicklung im <strong>Treuhandmodell (Escrow)</strong>{" "}
                über den Zahlungsdienstleister Stripe (siehe Abschnitt 6);
              </li>
              <li>
                Transaktionale Benachrichtigungen (E-Mail, SMS, Push,
                In-App);
              </li>
              <li>
                Moderation und Darstellung von Bewertungen (siehe
                Abschnitt 9).
              </li>
            </ul>
            <p className="rounded-lg border border-border-light bg-rect p-4">
              <strong className="text-text-primary">
                2.2 Juravia ist kein Rechtsberater.
              </strong>{" "}
              Juravia tritt ausschließlich als technischer Vermittler auf.
              <strong>
                {" "}
                Juravia erbringt selbst keine Rechtsdienstleistungen im Sinne
                der Rechtsanwaltsordnung (RAO) und erteilt keinen
                Rechtsrat.
              </strong>{" "}
              Der Rechtsberatungs­vertrag kommt ausschließlich{" "}
              <strong>unmittelbar zwischen der Rechtsanwält:in und der
              Mandant:in</strong>{" "}
              zustande. Juravia ist nicht Vertragspartei dieses
              Mandats­verhältnisses.
            </p>
            <p>
              <strong>2.3 Keine Gewähr für Inhalte der Beratung</strong> —
              Juravia übernimmt keine Verantwortung für die inhaltliche
              Richtigkeit, Vollständigkeit oder Qualität der durch
              Rechtsanwält:innen erbrachten Rechtsdienstleistungen.
            </p>
            <p>
              <strong>2.4 Rechnungsstellung</strong> — Die Rechnung für die
              erbrachte Rechtsdienstleistung wird von der Rechtsanwält:in{" "}
              <strong>direkt</strong> an die Mandant:in ausgestellt. Juravia
              tritt nicht als Rechnungsaussteller für die anwaltliche
              Leistung auf.
            </p>
            <p>
              <strong>2.5 Verfügbarkeit</strong> — Juravia ist um eine
              möglichst unterbrechungsfreie Verfügbarkeit der Plattform
              bemüht, garantiert diese jedoch nicht. Wartungsarbeiten,
              technische Störungen oder Ereignisse höherer Gewalt können zu
              vorübergehenden Einschränkungen führen.
            </p>
          </LegalSection>

          {/* 3 */}
          <LegalSection
            id="registrierung"
            title="3. Registrierung & Identitätsprüfung"
          >
            <p>
              <strong>3.1 Registrierung Mandant:innen</strong> — Die
              Registrierung als Mandant:in ist kostenlos. Es sind wahrheits­gemäße
              Angaben zu Name, E-Mail-Adresse und Telefonnummer erforderlich.
            </p>
            <p>
              <strong>3.2 Registrierung Rechtsanwält:innen (Vendor)</strong> —
              Die Registrierung als Vendor setzt voraus, dass die Person in
              Österreich als Rechtsanwält:in zugelassen und in eine
              österreichische Rechtsanwaltskammer eingetragen ist. Im Zuge
              der Registrierung sind zusätzlich Kanzleiangaben, Fachgebiete,
              UID-Nummer und Bankverbindung anzugeben.
            </p>
            <p>
              <strong>3.3 Identitätsprüfung (KYC)</strong> — Zur Aktivierung
              des Vendor-Profils ist eine Identitätsprüfung über{" "}
              <strong>Stripe Identity</strong> verpflichtend. Diese umfasst:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                Prüfung eines amtlichen Lichtbildausweises
                (Dokumentenprüfung);
              </li>
              <li>
                biometrischer Abgleich des Lichtbildes mit einem Selfie
                (<em>Selfie-Matching</em>).
              </li>
            </ul>
            <p>
              Die Verarbeitung biometrischer Daten erfolgt ausschließlich auf
              Grundlage der ausdrücklichen Einwilligung gemäß Art. 9 Abs. 2
              lit. a DSGVO. Ohne erfolgreiche Identitätsprüfung kann das
              Vendor-Profil nicht freigeschaltet werden. Details finden Sie
              in der{" "}
              <a href="/help/datenschutz#besondere-kategorien">
                Datenschutzerklärung
              </a>
              .
            </p>
            <p>
              <strong>3.4 IBAN-Verifizierung</strong> — Zur Bestätigung der
              Bankverbindung ist ein aktueller <strong>Kontoauszug (Bank
              Statement)</strong> hochzuladen. Die Prüfung erfolgt manuell
              durch Juravia.
            </p>
            <p>
              <strong>3.5 Zugangsdaten</strong> — Nutzer:innen sind
              verpflichtet, ihre Zugangsdaten vertraulich zu behandeln. Die
              Weitergabe an Dritte ist untersagt. Bei Verdacht auf
              unberechtigten Zugriff ist Juravia unverzüglich zu informieren.
            </p>
            <p>
              <strong>3.6 Kündigung des Nutzungsvertrags</strong> — Der
              Nutzungsvertrag kann von beiden Seiten jederzeit ohne Angabe
              von Gründen gekündigt werden. Die Kontoschließung erfolgt über
              das Dashboard. Offene Verpflichtungen (z.&nbsp;B. laufende
              Buchungen, offene Rechnungen) bleiben davon unberührt.
            </p>
          </LegalSection>

          {/* 4 */}
          <LegalSection
            id="vertragsschluss"
            title="4. Vertragsschluss & Buchung"
          >
            <p>
              <strong>4.1 Suche und Auswahl</strong> — Mandant:innen können
              auf der Plattform Rechtsanwält:innen nach Fachgebiet, Standort
              und Verfügbarkeit suchen und einen freien Terminslot auswählen.
            </p>
            <p>
              <strong>4.2 Buchung und Zahlung</strong> — Mit Klick auf die
              Schaltfläche zur kostenpflichtigen Buchung wird der
              Buchungsvertrag mit Juravia (betreffend die Nutzung der
              Plattform und die Zahlungsabwicklung) sowie gleichzeitig der{" "}
              <strong>Mandatsvertrag unmittelbar mit der
              Rechtsanwält:in</strong>{" "}
              abgeschlossen. Juravia ist nicht Vertragspartei des Mandats.
            </p>
            <p>
              <strong>4.3 Bestätigung</strong> — Die Buchung wird per E-Mail
              bestätigt. Die Buchungsdaten werden automatisiert an das
              Dashboard der gewählten Rechtsanwält:in übermittelt.
            </p>
            <p>
              <strong>4.4 Videoberatung (Daily.co)</strong> — Die
              Videoberatung findet in einem virtuellen Beratungsraum statt,
              der über Daily.co bereitgestellt wird. Der Zugang zum
              Beratungsraum ist{" "}
              <strong>
                frühestens 5&nbsp;Minuten vor dem vereinbarten Beginn
              </strong>{" "}
              möglich und endet{" "}
              <strong>
                automatisch spätestens 5&nbsp;Minuten nach dem vereinbarten
                Ende
              </strong>{" "}
              der Sitzung. Nach Ablauf dieses Zeitfensters wird der
              Beratungsraum geschlossen.
            </p>
            <p>
              <strong>4.5 Keine Aufzeichnung</strong> — Juravia zeichnet die
              Audio- oder Videoinhalte der Konsultationen nicht auf. Eine
              Aufzeichnung durch die Mandant:in oder die Rechtsanwält:in ist
              nur mit ausdrücklicher, gegenseitiger Zustimmung zulässig.
            </p>
          </LegalSection>

          {/* 5 */}
          <LegalSection
            id="pflichten-anwaelte"
            title="5. Pflichten der Rechtsanwälte (Vendor)"
          >
            <p>
              <strong>5.1 Standesrecht</strong> — Rechtsanwält:innen halten
              bei der Nutzung der Plattform sämtliche einschlägigen
              berufsrechtlichen Bestimmungen ein, insbesondere die
              Rechtsanwaltsordnung (RAO), die Richtlinien für die
              Berufsausübung der Rechtsanwälte (RL-BA) und die
              Verschwiegenheits­pflicht nach § 9 RAO.
            </p>
            <p>
              <strong>5.2 Richtigkeit der Angaben</strong> — Vendor:innen
              sind verpflichtet, Profil-, Kanzlei- und Verfügbarkeits­daten
              aktuell und wahrheitsgemäß zu pflegen.
            </p>
            <p>
              <strong>
                5.3 Verfügbarkeits­verwaltung (Availability)
              </strong>{" "}
              — Die Verwaltung der freien Terminslots erfolgt
              eigenverantwortlich durch die Rechtsanwält:in über das
              Dashboard. Blockierungen (<em>Unavailability</em>) sind
              rechtzeitig zu setzen.{" "}
              <strong>
                Für Buchungen, die auf nicht aktualisierten Slots bestätigt
                werden, trägt die Rechtsanwält:in die volle Verantwortung.
              </strong>{" "}
              Eine Stornierung zulasten der Mandant:in ohne triftigen Grund
              kann zu Vertragsstrafen oder zur Sperre des Vendor-Profils
              führen.
            </p>
            <p>
              <strong>5.4 Reaktion auf Buchungen</strong> — Vendor:innen
              reagieren zeitnah auf Buchungen und erscheinen pünktlich zur
              vereinbarten Videoberatung.
            </p>
            <p>
              <strong>5.5 Subscription / SaaS</strong> — Die Nutzung der
              Listing- und Matching-Funktionen ist nach Ablauf der
              kostenfreien Testphase (siehe Abschnitt 6) an ein
              kostenpflichtiges Abonnement gebunden.
            </p>
            <p>
              <strong>5.6 Verbotene Inhalte</strong> — Vendor:innen
              verpflichten sich, keine irreführenden, unzulässig
              vergleichenden oder gegen das Standesrecht verstoßenden Inhalte
              auf dem Profil zu veröffentlichen.
            </p>
          </LegalSection>

          {/* 6 */}
          <LegalSection
            id="preise-zahlung"
            title="6. Preise, Zahlung & Escrow"
          >
            <p>
              <strong>6.1 Testphase (Trial)</strong> — Neue Vendor:innen
              erhalten nach erfolgreicher Identitätsprüfung eine kostenfreie
              Testphase von <strong>15&nbsp;Tagen</strong>. Nach Ablauf der
              Testphase ist der Zugang zu den Listing- und Matching-Funktionen
              an ein aktives kostenpflichtiges Abonnement gebunden.
            </p>
            <p>
              <strong>6.2 Abonnement (SaaS-Subscription)</strong> — Juravia
              bietet zwei Abonnement­modelle an:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Monatliches Abonnement:</strong> automatische
                monatliche Verlängerung, jederzeit zum Ende der laufenden
                Periode kündbar.
              </li>
              <li>
                <strong>Jahresabonnement:</strong> Laufzeit 12 Monate,
                automatische jährliche Verlängerung, kündbar zum Ende der
                laufenden Jahresperiode.
              </li>
            </ul>
            <p>
              Alle Preise sind auf der Preisübersicht der Plattform ersichtlich.
              Sofern nicht anders angegeben, verstehen sich die Preise in{" "}
              <strong>Euro zuzüglich 20 % Umsatzsteuer</strong> (USt., falls
              anwendbar) gemäß österreichischem Umsatzsteuergesetz (UStG).
              Die Abrechnung erfolgt über <strong>Stripe Billing</strong>.
            </p>
            <p>
              <strong>6.3 Honorar der Rechtsanwält:in</strong> — Das Honorar
              für die anwaltliche Leistung wird zwischen Mandant:in und
              Rechtsanwält:in vereinbart und ergibt sich aus dem bei der
              Buchung angezeigten Betrag.
            </p>
            <p className="rounded-lg border border-border-light bg-rect p-4">
              <strong className="text-text-primary">
                6.4 Treuhandmodell (Escrow).
              </strong>{" "}
              Die Zahlung der Mandant:in wird über Stripe im{" "}
              <strong>Treuhandmodell</strong> abgewickelt. Der Betrag wird
              bei der Buchung autorisiert und zunächst treuhändisch verwahrt.
              Die Auszahlung an die Rechtsanwält:in erfolgt{" "}
              <strong>
                automatisch 2&nbsp;Stunden nach dem planmäßigen Ende der
                Konsultation
              </strong>
              , sofern innerhalb dieses Zeitfensters keine Streitigkeit
              gemeldet oder keine technische Beanstandung erhoben wird.
            </p>
            <p>
              <strong>6.5 Auszahlung (Payout)</strong> — Die ausbezahlten
              Beträge werden dem Vendor-Wallet gutgeschrieben. Eine
              Auszahlung an die hinterlegte IBAN ist ab einem{" "}
              <strong>Mindestbetrag von 50&nbsp;EUR</strong> möglich. Zur
              Betrugsprävention erfolgt eine manuelle Verifizierung der
              Transaktionen, die in der Regel{" "}
              <strong>1 bis 2 Bankarbeitstage</strong> in Anspruch nimmt.
            </p>
            <p>
              <strong>6.6 Änderung der Bankverbindung</strong> — Eine
              Änderung der hinterlegten IBAN bedarf der{" "}
              <strong>manuellen Freigabe durch Juravia</strong> nach Vorlage
              eines aktuellen Kontoauszugs (Bank Statement). Aus
              Sicherheitsgründen gilt nach jeder IBAN-Änderung eine{" "}
              <strong>Cooldown-Periode</strong>, während der keine
              Auszahlungen möglich sind. Die Dauer der Cooldown-Periode wird
              im Dashboard transparent angezeigt.
            </p>
            <p>
              <strong>6.7 Verzug</strong> — Im Falle eines
              Zahlungsverzuges gegenüber Juravia (insbesondere bei
              SaaS-Subscription) gelten die gesetzlichen Verzugsfolgen.
              Juravia ist berechtigt, das Vendor-Profil bei ausbleibender
              Zahlung vorübergehend zu deaktivieren.
            </p>
          </LegalSection>

          {/* 7 */}
          <LegalSection
            id="stornierung"
            title="7. Stornierung & Widerrufsrecht"
          >
            <p>
              <strong>7.1 Stornierung durch die Mandant:in</strong> — Eine
              Stornierung der Buchung mit{" "}
              <strong>vollständiger Rückerstattung</strong> ist möglich,
              sofern die Stornierung vor dem von der Rechtsanwält:in im
              Profil hinterlegten <strong>Stornierungs-Schwellenwert
              (Threshold)</strong> erfolgt. Dieser Schwellenwert wird vor
              Abschluss der Buchung transparent angezeigt. Nach Ablauf des
              Schwellenwerts ist eine Stornierung grundsätzlich nicht mehr
              möglich bzw. berechtigt nicht mehr zur Rückerstattung.
            </p>
            <p>
              <strong>7.2 Stornierung durch die Rechtsanwält:in</strong> —
              Die Rechtsanwält:in kann eine Buchung nur aus triftigem Grund
              stornieren. In diesem Fall wird der Mandant:in der volle Betrag
              zurückerstattet.
            </p>
            <p>
              <strong>7.3 Technische Probleme / Nichterbringung</strong> —
              Kommt die Konsultation aus einem von der Rechtsanwält:in zu
              vertretenden Grund nicht zustande, wird der einbehaltene Betrag
              vollständig an die Mandant:in zurückerstattet. Meldungen zu
              technischen Problemen oder Streitigkeiten sind innerhalb des
              unter Abschnitt 6.4 genannten 2-Stunden-Fensters an Juravia zu
              richten.
            </p>

            <h3 className="mt-6 text-base font-semibold text-text-primary">
              7.4 Widerrufsrecht für Verbraucher:innen (FAGG)
            </h3>
            <p>
              Verbraucher:innen im Sinne des § 1 KSchG steht nach dem
              Fern- und Auswärtsgeschäfte-Gesetz (FAGG){" "}
              <strong>
                grundsätzlich ein Widerrufsrecht von 14&nbsp;Tagen
              </strong>{" "}
              ab Vertragsabschluss zu, das ohne Angabe von Gründen ausgeübt
              werden kann.
            </p>
            <p className="rounded-lg border border-border-light bg-rect p-4">
              <strong className="text-text-primary">
                Hinweis zum vorzeitigen Erlöschen des Widerrufsrechts:
              </strong>{" "}
              Mit der Buchung einer Konsultation fordert die Mandant:in
              Juravia ausdrücklich auf, mit der Ausführung der
              Vermittlungs­leistung vor Ablauf der Widerrufsfrist zu beginnen,
              und bestätigt Kenntnis davon, dass das Widerrufsrecht gemäß{" "}
              <strong>§ 18 Abs. 1 Z 1 FAGG</strong> mit vollständiger
              Erbringung der Dienstleistung erlischt. Das Widerrufsrecht
              gegenüber der Rechtsanwält:in richtet sich nach den
              gesetzlichen Bestimmungen und den von der Rechtsanwält:in
              bereitgestellten Informationen.
            </p>
            <p>
              <strong>Widerrufsbelehrung Kurzfassung:</strong> Der Widerruf
              ist an{" "}
              <a href="mailto:[EMAIL_TBD]">[EMAIL_TBD]</a> zu richten. Ein
              Muster-Widerrufsformular finden Sie unter{" "}
              <a href="/widerruf">/widerruf</a>.
            </p>
          </LegalSection>

          {/* 8 */}
          <LegalSection id="haftung" title="8. Haftungsausschluss">
            <p>
              <strong>8.1 Keine Haftung für anwaltliche Leistungen</strong> —
              Juravia haftet ausdrücklich nicht für Inhalt, Richtigkeit,
              Rechtzeitigkeit, Vollständigkeit oder Qualität der durch
              Rechtsanwält:innen erbrachten Rechtsdienstleistungen. Für
              Schäden aus anwaltlicher Pflichtverletzung haftet
              ausschließlich die jeweilige Rechtsanwält:in im Rahmen ihrer
              gesetzlichen Berufshaftpflichtversicherung (§ 21a RAO).
            </p>
            <p>
              <strong>8.2 Plattformbezogene Haftung</strong> — Juravia haftet
              nach den gesetzlichen Bestimmungen für Vorsatz und grobe
              Fahrlässigkeit. Die Haftung für leichte Fahrlässigkeit ist —
              ausgenommen bei Personenschäden, bei arglistigem Verschweigen
              eines Mangels und bei Verletzung wesentlicher Vertragspflichten
              (Kardinalpflichten) — ausgeschlossen. Bei Verletzung von
              Kardinalpflichten ist die Haftung auf den vertrags­typischen,
              vorhersehbaren Schaden begrenzt.
            </p>
            <p>
              <strong>8.3 Keine Einschränkung bei
              Verbraucher:innen-Ansprüchen</strong> — Gesetzliche
              Haftungsansprüche von Verbraucher:innen nach dem
              Konsumentenschutzgesetz (KSchG) und dem Produkthaftungsgesetz
              (PHG) bleiben unberührt.
            </p>
            <p>
              <strong>8.4 Verfügbarkeit der Plattform</strong> — Juravia
              haftet nicht für kurzfristige technische Ausfälle,
              Wartungsfenster oder Ereignisse höherer Gewalt.
            </p>
            <p>
              <strong>8.5 Inhalte Dritter</strong> — Juravia macht sich
              Inhalte, die von Rechtsanwält:innen oder Mandant:innen auf der
              Plattform veröffentlicht werden (Profile, Bewertungen,
              Dokumente), nicht zu eigen.
            </p>
          </LegalSection>

          {/* 9 — NEW: BEWERTUNGEN */}
          <LegalSection
            id="bewertungen"
            title="9. Bewertungen & Moderation"
          >
            <p>
              <strong>9.1 Zweck</strong> — Bewertungen dienen der
              transparenten Information künftiger Mandant:innen und fördern
              die Qualität der vermittelten Leistungen.
            </p>
            <p>
              <strong>9.2 Zwei Bewertungsarten</strong> — In Umsetzung der
              Richtlinie (EU) 2019/2161 (Omnibus-Richtlinie) unterscheidet
              Juravia transparent zwei Arten von Bewertungen:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Verifizierte Bewertungen („Verified"):</strong>{" "}
                werden <strong>automatisch</strong> nach einer
                kostenpflichtigen und erfolgreich abgeschlossenen Konsultation
                auf der Plattform generiert. Juravia stellt sicher, dass die
                bewertende Person die Dienstleistung tatsächlich in Anspruch
                genommen hat.
              </li>
              <li>
                <strong>Direkte Bewertungen („Direkt"):</strong> können ohne
                eine über die Plattform abgewickelte Konsultation auf dem
                Profil abgegeben werden und werden entsprechend
                gekennzeichnet.
              </li>
            </ul>
            <p>
              <strong>9.3 Moderation</strong> — Juravia behält sich eine{" "}
              <strong>manuelle Moderation</strong> aller Bewertungen vor
              Veröffentlichung vor. Zurückgewiesen oder entfernt werden
              Bewertungen insbesondere bei:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                rechtswidrigen, beleidigenden, diskriminierenden oder
                ehrverletzenden Inhalten;
              </li>
              <li>
                offensichtlich falschen Tatsachenbehauptungen
                (Rufschädigung / Kreditschädigung);
              </li>
              <li>
                Verstößen gegen Persönlichkeits­rechte oder die
                Verschwiegenheits­pflicht;
              </li>
              <li>
                Bewertungen, die offensichtlich manipulativ oder kommerziell
                motiviert sind (z.&nbsp;B. bezahlte Negativ­bewertungen).
              </li>
            </ul>
            <p>
              Eine Ablehnung erfolgt{" "}
              <strong>
                nicht aufgrund der inhaltlichen Richtung (positiv/negativ)
              </strong>{" "}
              einer Bewertung, sondern ausschließlich aus sachlichen Gründen.
            </p>
            <p>
              <strong>9.4 Pflichten der Bewertenden</strong> — Bewertende
              verpflichten sich, nur wahrheitsgemäße und auf eigener
              Erfahrung beruhende Bewertungen abzugeben.
            </p>
          </LegalSection>

          {/* 10 */}
          <LegalSection
            id="urheberrecht"
            title="10. Urheberrecht & Nutzungsrechte"
          >
            <p>
              <strong>10.1 Rechte an Plattform­inhalten</strong> — Sämtliche
              Inhalte der Plattform (Logos, Design, Texte, Datenbanken,
              Software) sind urheberrechtlich geschützt. Eine Verwendung
              außerhalb der vertragsgemäßen Nutzung bedarf der vorherigen
              schriftlichen Zustimmung von Juravia.
            </p>
            <p>
              <strong>10.2 Nutzer-generierte Inhalte</strong> — Nutzer:innen
              räumen Juravia an von ihnen eingestellten Inhalten (z.&nbsp;B.
              Profiltexte, Profilbilder, Bewertungen) ein einfaches,
              unentgeltliches, räumlich und zeitlich unbeschränktes
              Nutzungsrecht zum Zwecke des Betriebs und der Bewerbung der
              Plattform ein. Die Urheberrechte verbleiben bei den
              Nutzer:innen.
            </p>
            <p>
              <strong>10.3 Rechte am eigenen Inhalt</strong> — Nutzer:innen
              gewährleisten, über die erforderlichen Rechte an den von ihnen
              eingestellten Inhalten zu verfügen und keine Rechte Dritter zu
              verletzen.
            </p>
          </LegalSection>

          {/* 11 */}
          <LegalSection id="aenderungen-agb" title="11. Änderungen der AGB">
            <p>
              <strong>11.1 Änderungsvorbehalt</strong> — Juravia behält sich
              vor, diese AGB mit Wirkung für die Zukunft zu ändern,
              insbesondere bei Änderungen der Rechtslage, bei
              höchstrichterlichen Entscheidungen, bei technischen
              Neuerungen oder bei Anpassung der Leistungen.
            </p>
            <p>
              <strong>11.2 Ankündigung</strong> — Wesentliche Änderungen
              werden den Nutzer:innen mindestens{" "}
              <strong>sechs Wochen</strong> vor Inkrafttreten per E-Mail an
              die hinterlegte Adresse angekündigt.
            </p>
            <p>
              <strong>11.3 Zustimmung / Widerspruch</strong> —
              Widersprechen Nutzer:innen den Änderungen nicht innerhalb
              dieser Frist, gelten die geänderten AGB als angenommen. Im
              Fall eines Widerspruchs steht beiden Parteien ein
              außerordentliches Kündigungsrecht zu. Juravia wird in der
              Änderungsmitteilung auf die Bedeutung des Schweigens
              ausdrücklich hinweisen.
            </p>
          </LegalSection>

          {/* 12 */}
          <LegalSection
            id="gerichtsstand"
            title="12. Gerichtsstand & Rechtswahl"
          >
            <p>
              <strong>12.1 Rechtswahl</strong> — Auf sämtliche
              Vertragsverhältnisse zwischen Juravia und ihren Nutzer:innen
              findet <strong>österreichisches Recht</strong> unter Ausschluss
              des UN-Kaufrechts (CISG) und der Verweisungsnormen des
              internationalen Privatrechts Anwendung. Bei Verbraucher:innen
              gilt dies nur, soweit der gewährte Schutz nicht durch
              zwingende Bestimmungen des Rechts des Staates, in dem die
              Verbraucher:in ihren gewöhnlichen Aufenthalt hat, entzogen
              wird.
            </p>
            <p>
              <strong>12.2 Gerichtsstand</strong> — Als ausschließlicher
              Gerichtsstand für alle Streitigkeiten aus diesen AGB wird{" "}
              <strong>Wien, Österreich</strong> vereinbart, soweit dies
              gesetzlich zulässig ist. Bei Verbraucher:innen bleibt der
              allgemeine Verbrauchergerichtsstand gemäß § 14 KSchG unberührt.
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              12.3 Online-Streitbeilegung
            </h3>
            <p>
              Die Europäische Kommission stellt eine Plattform zur
              Online-Streitbeilegung (OS-Plattform) gemäß Art. 14 Abs. 1
              ODR-VO bereit:{" "}
              <a
                href="https://ec.europa.eu/consumers/odr"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://ec.europa.eu/consumers/odr
              </a>
              .
            </p>
            <p>
              Juravia ist weder verpflichtet noch grundsätzlich bereit, an
              einem Streitbeilegungs­verfahren vor einer
              Verbraucherschlichtungs­stelle teilzunehmen. Etwaige gesetzliche
              Teilnahme­pflichten bleiben unberührt.
            </p>

            <h3 className="mt-4 text-base font-semibold text-text-primary">
              12.4 Salvatorische Klausel
            </h3>
            <p>
              Sollten einzelne Bestimmungen dieser AGB unwirksam sein oder
              werden, so berührt dies die Wirksamkeit der übrigen
              Bestimmungen nicht. An die Stelle der unwirksamen Bestimmung
              tritt die gesetzlich zulässige Regelung, die dem wirtschaftlichen
              Zweck der unwirksamen Bestimmung am nächsten kommt.
            </p>
          </LegalSection>
        </div>

        {/* Disclaimer */}
        <aside
          role="note"
          className="mt-12 rounded-xl border border-border-light bg-rect p-5 text-sm text-text-secondary"
        >
          <strong className="text-text-primary">Hinweis:</strong> Diese AGB
          wurden nach bestem Wissen erstellt. Für eine rechtsverbindliche
          Prüfung im Einzelfall empfehlen wir die Konsultation eines
          Rechtsanwalts.
        </aside>
      </article>
    </>
  );
}