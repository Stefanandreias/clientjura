import Link from 'next/link';
import { Globe } from 'lucide-react';

// --- SVG Icons (Optimized & Accessible) ---
function FacebookSVG() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function XSVG() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramSVG() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const Footer = () => {
  // Static pentru prevenirea erorilor de hidratare în Next.js
  const CURRENT_YEAR = 2026;

  // `comingSoon: true` => pagina nu există încă. Randăm textul ne-clickabil
  // (fără <Link>) ca să evităm prefetch 404 în producție. Când pagina e creată,
  // se șterge flag-ul și linkul redevine activ.
  const sections = [
    {
      title: "Support",
      links: [
        { name: "Hilfezentrum", href: "/help" },
        { name: "Sicherheitssupport", href: "/safety", comingSoon: true },
        { name: "Stornierungsoptionen", href: "/cancellation", comingSoon: true },
        { name: "Problem melden", href: "/report", comingSoon: true },
        { name: "Benutzerhandbuch", href: "/guide", comingSoon: true },
      ]
    },
    {
      title: "Fachleute",
      links: [
        { name: "Praxis registrieren", href: "/join", comingSoon: true },
        { name: "Ressourcen für Experten", href: "/resources", comingSoon: true },
        { name: "Community-Forum", href: "/community", comingSoon: true },
        { name: "Unternehmensservices", href: "/enterprise", comingSoon: true },
        { name: "Identitätsprüfung", href: "/verification", comingSoon: true },
      ]
    },
    {
      title: "Plattform",
      links: [
        { name: "Über uns", href: "/about" },
        { name: "Pressezentrum", href: "/press", comingSoon: true },
        { name: "Karriere", href: "/careers", comingSoon: true },
        { name: "Investoren", href: "/investors", comingSoon: true },
        { name: "Nachhaltigkeit", href: "/impact", comingSoon: true },
      ]
    }
  ];

  // Schema.org optimizat pentru Austria (Logo sincronizat & Social Media)
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Juravia",
    "url": "https://www.juravia.at",
    "logo": "https://res.cloudinary.com/dupds8kwc/image/upload/v1776069522/logo_xyfz6q.png",
    "sameAs": [
      "https://facebook.com/juravia", 
      "https://linkedin.com/company/juravia",
      "https://instagram.com/juravia"
    ],
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Wien",
      "addressCountry": "AT"
    }
  };

  return (
    <footer className="bg-input-bg border-t border-gray-200 pt-12 pb-8 text-text-primary">
      {/* Injectare JSON-LD pentru SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      <div className="max-w-350 mx-auto px-6">
        {/* Navigare - Grid pe 3 coloane */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-gray-200">
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="font-semibold text-sm mb-4 text-text-primary uppercase tracking-tight">
                {section.title}
              </h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.name}>
                    {link.comingSoon ? (
                      // Pagină inexistentă încă: text ne-clickabil (fără prefetch/404)
                      <span
                        className="text-sm font-normal text-text-primary/60 cursor-default"
                        aria-disabled="true"
                      >
                        {link.name}
                      </span>
                    ) : (
                      <Link
                        href={link.href}
                        prefetch={false}
                        className="text-sm font-normal text-text-primary hover:underline transition-colors"
                      >
                        {link.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bara de jos - Copyright, Legale și Social Media */}
        <div className="mt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-text-primary">
          <div className="flex flex-wrap justify-center md:justify-start items-center gap-2">
            <span className="font-medium">© {CURRENT_YEAR} Juravia</span>
            <span className="hidden md:inline">·</span>
            <Link href="/help/datenschutz/" className="hover:underline text-text-primary">Datenschutz</Link>
            <span className="hidden md:inline">·</span>
            <Link href="/help/agb/" className="hover:underline text-text-primary">AGB & Nutzungsbedingungen</Link>
            <span className="hidden md:inline">·</span>
            <Link href="/help/gdpr/" className="hover:underline text-text-primary">Ihre Rechte (DSGVO)</Link>
            <span className="hidden md:inline">·</span>
            <Link href="/help/impressum/" className="hover:underline text-text-primary">Impressum</Link>
          </div>

          <div className="flex items-center gap-6 font-semibold">
            {/* Selector Limbă (Static Desktop) */}
            <div className="flex items-center gap-2 text-text-primary cursor-default">
              <Globe size={16} />
              <span>Deutsch (AT)</span>
            </div>
            
            {/* Social Media Links */}
            <div className="flex items-center gap-4">
              <Link href="https://facebook.com/juravia" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-text-primary hover:opacity-80 transition-opacity">
                <FacebookSVG />
              </Link>
              <Link href="https://twitter.com/juravia" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)" className="text-text-primary hover:opacity-80 transition-opacity">
                <XSVG />
              </Link>
              <Link href="https://instagram.com/juravia" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-text-primary hover:opacity-80 transition-opacity">
                <InstagramSVG />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;