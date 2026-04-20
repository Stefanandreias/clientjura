import Link from 'next/link';
import { Globe } from 'lucide-react';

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
  // Static pentru Next.js Server Components
  const CURRENT_YEAR = 2026;

  const sections = [
    {
      title: "Support",
      links: [
        { name: "Hilfezentrum", href: "/help" },
        { name: "Sicherheitssupport", href: "/safety" },
        { name: "Stornierungsoptionen", href: "/cancellation" },
        { name: "Problem melden", href: "/report" },
        { name: "Benutzerhandbuch", href: "/guide" },
      ]
    },
    {
      title: "Fachleute",
      links: [
        { name: "Praxis registrieren", href: "/join" },
        { name: "Ressourcen für Experten", href: "/resources" },
        { name: "Community-Forum", href: "/community" },
        { name: "Unternehmensservices", href: "/enterprise" },
        { name: "Identitätsprüfung", href: "/verification" },
      ]
    },
    {
      title: "Plattform",
      links: [
        { name: "Über uns", href: "/about" },
        { name: "Pressezentrum", href: "/press" },
        { name: "Karriere", href: "/careers" },
        { name: "Investoren", href: "/investors" },
        { name: "Nachhaltigkeit", href: "/impact" },
      ]
    }
  ];

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Juravia.at",
    "url": "https://www.juravia.at",
    "logo": "https://www.platformata.ro/logo.png",
    "sameAs": [
      "https://facebook.com/platforma", 
      "https://linkedin.com/company/platforma"
    ]
  };

  return (
    <footer className="bg-input-bg border-t border-gray-200 pt-12 pb-8 text-text-primary">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      <div className="max-w-350 mx-auto px-6">
        {/* Navigare - Linkurile folosesc acum culoarea primară direct */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-gray-200">
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="font-semibold text-sm mb-4 text-text-primary uppercase tracking-tight">
                {section.title}
              </h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link 
                      href={link.href} 
                      className="text-sm font-normal text-text-primary hover:underline transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bara de jos - Totul pe text-text-primary */}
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
            <button className="flex items-center gap-2 hover:underline text-text-primary">
              <Globe size={16} />
              <span>Deutsch (AT)</span>
            </button>
            
            <div className="flex items-center gap-4">
              <Link href="#" aria-label="Facebook" className="text-text-primary">
                <FacebookSVG />
              </Link>
              <Link href="#" aria-label="X (Twitter)" className="text-text-primary">
                <XSVG />
              </Link>
              <Link href="#" aria-label="Instagram" className="text-text-primary">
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