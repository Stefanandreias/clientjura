import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { LegalSidebar } from "./_components/LegalSidebar";
import { LegalMobileNav } from "./_components/LegalMobileNav";

export const metadata: Metadata = {
  title: {
    template: "%s | Juravia",
    default: "Rechtliche Informationen | Juravia",
  },
  description:
    "Rechtliche Informationen, Datenschutzerklärung und AGB der Juravia-Plattform.",
  robots: { index: true, follow: true },
};

const SITE_URL = "https://juravia.at";

/** JSON-LD: Organization + WebPage (shared across all legal pages). */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "[FIRMENNAME_TBD]",
      url: SITE_URL,
      logo: "https://res.cloudinary.com/dupds8kwc/image/upload/q_auto/f_auto/v1776069522/logo_xyfz6q.png",
      address: {
        "@type": "PostalAddress",
        streetAddress: "[ADRESSE_TBD]",
        addressCountry: "AT",
      },
      email: "[EMAIL_TBD]",
      telephone: "[TELEFON_TBD]",
      vatID: "[UID_TBD]",
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/help#webpage`,
      url: `${SITE_URL}/help`,
      name: "Rechtliche Informationen",
      inLanguage: "de-AT",
      isPartOf: { "@id": `${SITE_URL}/#organization` },
      description:
        "Rechtliche Informationen, Datenschutzerklärung und AGB der Juravia-Plattform.",
    },
  ],
};

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ─── Normal header (non-sticky, with Hilfe-Center text) ─── */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-5 lg:px-8">
          <Link href="/help" aria-label="Zur Startseite" className="flex items-center">
            <Image
              src="https://res.cloudinary.com/dupds8kwc/image/upload/q_auto/f_auto/v1776069522/logo_xyfz6q.png"
              alt="Juravia"
              width={140}
              height={38}
              priority
              className="h-8 w-auto lg:h-10"
              style={{ width: "auto" }}
            />
            <span className="ml-2 text-base font-semibold text-text-primary">
              Hilfe-Center
            </span>
          </Link>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 py-10 lg:px-8 lg:py-16">
        {/* Breadcrumb + page heading */}
        <header className="mb-8 lg:mb-12">
          <nav aria-label="Brotkrumen" className="mb-3">
            <ol className="flex items-center gap-2 text-sm text-text-secondary">
              <li>
                <Link href="/" className="hover:text-text-primary">
                  Startseite
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRightIcon />
              </li>
              <li aria-current="page" className="text-text-primary">
                Rechtliches
              </li>
            </ol>
          </nav>

          <h1 className="text-3xl font-semibold tracking-tight text-text-primary lg:text-4xl">
            Rechtliche Informationen
          </h1>
          <p className="mt-2 max-w-2xl text-base text-text-primary">
            Datenschutz, Allgemeine Geschäftsbedingungen und Ihre Rechte nach
            der DSGVO.
          </p>
        </header>

        {/* Mobile navigation */}
        <LegalMobileNav />

        {/* Desktop grid: sidebar + content */}
        <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-12">
          <LegalSidebar />

          <main
            id="main-content"
            className="min-w-0 scroll-mt-28 [&_section]:scroll-mt-28"
          >
            {children}
          </main>
        </div>
      </div>
    </>
  );
}

/* ─── Hardcoded SVG icons ─── */

function ChevronRightIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}