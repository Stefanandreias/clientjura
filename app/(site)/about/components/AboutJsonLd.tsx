const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://juravia.at";

export default function AboutJsonLd() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Enact",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`, // ajustează către logo-ul real
      sameAs: [
        // adaugă canalele reale dacă există
        // `${SITE_URL}/...`
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Enact",
      url: SITE_URL,
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/lawyers?query={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "Despre Enact",
      url: `${SITE_URL}/about`,
      isPartOf: { "@type": "WebSite", url: SITE_URL, name: "Enact" },
      about: { "@type": "Organization", name: "Enact", url: SITE_URL },
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Acasă", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Despre", item: `${SITE_URL}/about` },
        ],
      },
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
