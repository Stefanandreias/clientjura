// app/help/(legal)/_data/legal-nav.ts

export type LegalAnchor = {
  /** HTML id used for in-page anchor navigation */
  id: string;
  /** Visible label (de-AT) */
  label: string;
};

export type LegalPage = {
  /** Route slug relative to /help */
  slug: "datenschutz" | "agb" | "gdpr" | "impressum";
  /** Full pathname */
  href: string;
  /** Menu label */
  label: string;
  /** Short description used in metadata */
  description: string;
  /** In-page anchors (table of contents) */
  anchors: readonly LegalAnchor[];
};

/**
 * Single source of truth for the legal section.
 * Used by:
 *  - (legal)/layout.tsx (sidebar + mobile nav)
 *  - individual page.tsx files (anchors + metadata)
 */
export const LEGAL_PAGES: readonly LegalPage[] = [
  {
    slug: "datenschutz",
    href: "/help/datenschutz",
    label: "Datenschutzerklärung & Cookies",
    description:
      "Informationen zur Verarbeitung personenbezogener Daten und zur Cookie-Nutzung auf Juravia.",
    anchors: [
      { id: "verantwortlicher", label: "Verantwortlicher" },
      { id: "datenerhebung", label: "Erhebung personenbezogener Daten" },
      { id: "verarbeitungszwecke", label: "Zwecke der Verarbeitung" },
      { id: "rechtsgrundlagen", label: "Rechtsgrundlagen" },
      { id: "empfaenger", label: "Empfänger der Daten" },
      { id: "besondere-kategorien", label: "Besondere Kategorien (Art. 9)" },
      { id: "bewertungen", label: "Bewertungen & Transparenz" },
      { id: "speicherdauer", label: "Speicherdauer" },
      { id: "cookies", label: "Cookies & Tracking" },
      { id: "drittland", label: "Drittlandübermittlung" },
      { id: "betroffenenrechte", label: "Betroffenenrechte" },
      { id: "datensicherheit", label: "Datensicherheit" },
      { id: "kontakt-datenschutz", label: "Kontakt Datenschutz" },
    ],
  },
  {
    slug: "agb",
    href: "/help/agb",
    label: "Allgemeine Geschäftsbedingungen",
    description:
      "Allgemeine Geschäftsbedingungen für die Nutzung der Vermittlungsplattform Juravia.",
    anchors: [
      { id: "geltungsbereich", label: "Geltungsbereich & Vertragspartner" },
      { id: "leistungsbeschreibung", label: "Leistungsbeschreibung" },
      { id: "registrierung", label: "Registrierung & Identitätsprüfung" },
      { id: "vertragsschluss", label: "Vertragsschluss & Buchung" },
      { id: "pflichten-anwaelte", label: "Pflichten der Rechtsanwälte" },
      { id: "preise-zahlung", label: "Preise, Zahlung & Escrow" },
      { id: "stornierung", label: "Stornierung & Widerrufsrecht" },
      { id: "haftung", label: "Haftungsausschluss" },
      { id: "bewertungen", label: "Bewertungen & Moderation" },
      { id: "urheberrecht", label: "Urheberrecht & Nutzungsrechte" },
      { id: "aenderungen-agb", label: "Änderungen der AGB" },
      { id: "gerichtsstand", label: "Gerichtsstand & Rechtswahl" },
    ],
  },
  {
    slug: "gdpr",
    href: "/help/gdpr",
    label: "Datenschutzrechte (DSGVO)",
    description:
      "Ihre Rechte nach der Datenschutz-Grundverordnung (DSGVO) auf Juravia.",
    anchors: [
      { id: "ueberblick", label: "Überblick über Ihre Rechte" },
      { id: "auskunft", label: "Auskunftsrecht (Art. 15)" },
      { id: "berichtigung", label: "Recht auf Berichtigung (Art. 16)" },
      { id: "loeschung", label: "Recht auf Löschung (Art. 17)" },
      { id: "einschraenkung", label: "Einschränkung (Art. 18)" },
      { id: "datenuebertragbarkeit", label: "Datenübertragbarkeit (Art. 20)" },
      { id: "widerspruch", label: "Widerspruchsrecht (Art. 21)" },
      { id: "widerruf", label: "Widerruf der Einwilligung" },
      { id: "beschwerde", label: "Beschwerde bei der Datenschutzbehörde" },
      { id: "antrag-stellen", label: "Antrag stellen" },
    ],
  },
  {
    slug: "impressum",
    href: "/help/impressum",
    label: "Impressum",
    description:
      "Impressum und Offenlegung gemäß § 5 ECG, § 14 UGB, § 63 GewO und § 25 MedienG.",
    anchors: [
      { id: "diensteanbieter", label: "Diensteanbieter (§ 5 ECG)" },
      { id: "unternehmensgegenstand", label: "Unternehmensgegenstand" },
      { id: "aufsichtsbehoerde", label: "Aufsichtsbehörde" },
      { id: "berufsrecht", label: "Berufsrecht" },
      { id: "offenlegung", label: "Offenlegung (§ 25 MedienG)" },
      { id: "haftung-inhalte", label: "Haftung für Inhalte" },
      { id: "haftung-links", label: "Haftung für Links" },
      { id: "streitbeilegung", label: "Online-Streitbeilegung" },
    ],
  },
] as const;

/**
 * Helper: retrieve a single legal page config by slug.
 * Returns undefined if slug is unknown.
 */
export function getLegalPage(
  slug: LegalPage["slug"]
): LegalPage | undefined {
  return LEGAL_PAGES.find((p) => p.slug === slug);
}