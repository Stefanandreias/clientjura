const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://juravia.at";

/**
 * Structured data für /about.
 * Hinweis: Juravia ist KEINE Anwaltskanzlei — die Hauptentität ist eine
 * Organization (digitale Plattform), nicht LegalService.
 */
export default function AboutJsonLd() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Juravia",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.svg`,
      description:
        "Juravia ist eine digitale Plattform zur Anwaltssuche in Österreich. Nutzer finden, vergleichen und buchen Beratungen mit passenden Rechtsanwältinnen und Rechtsanwälten.",
      areaServed: { "@type": "Country", name: "Österreich" },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Juravia",
      url: SITE_URL,
      inLanguage: "de-AT",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/rechtsanwaelte?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "Über Juravia",
      url: `${SITE_URL}/about`,
      inLanguage: "de-AT",
      isPartOf: { "@type": "WebSite", url: SITE_URL, name: "Juravia" },
      about: {
        "@type": "Organization",
        name: "Juravia",
        url: SITE_URL,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Startseite", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Über Juravia", item: `${SITE_URL}/about` },
      ],
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
