"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

type MobileNavProps = {
  open: boolean;
  onClose: () => void;
};

export default function MobileNav({ open, onClose }: MobileNavProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Lock scroll + ESC + Auto-close la redimensionare (desktop)
  useEffect(() => {
    if (!open) return;

    // Lock scroll
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    // Escape key
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);

    // Resize window (închide la lg breakpoint >= 1024px)
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        onClose();
      }
    };
    window.addEventListener("resize", onResize);

    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, onClose]);

  // Focus trap simplu
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
      'a,button,[tabindex]:not([tabindex="-1"])'
    );
    if (!nodes?.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          aria-modal="true"
          role="dialog"
          aria-label="Mobiles Navigationsmenü"
          className="fixed inset-0 z-999"
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          {/* Scrim (doar fade) */}
          <motion.button
            aria-label="Menü schließen"
            onClick={onClose}
            className="absolute inset-0 bg-black/40 cursor-default"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.18 } }}
            exit={{ opacity: 0, transition: { duration: 0.18 } }}
          />

          {/* Sheet (doar slide) */}
          <motion.div
            ref={panelRef}
            onKeyDown={onKeyDown}
            className="absolute inset-y-0 right-0 w-full sm:w-80 bg-white flex flex-col shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0, transition: { type: "spring", stiffness: 380, damping: 36, mass: 0.6 } }}
            exit={{ x: "100%", transition: { duration: 0.18, ease: "easeIn" } }}
          >
            {/* Header sheet */}
            <div className="flex items-center justify-between h-14 px-4 border-b border-black/10 shrink-0">
              <span className="text-base font-semibold text-gray-900">Menü</span>
              <button
                onClick={onClose}
                className="rounded-full p-2 hover:bg-gray-100 transition-colors"
                aria-label="Schließen"
              >
                <CloseIcon className="h-6 w-6 text-gray-900" />
              </button>
            </div>

            {/* Conținut scrollabil - Link-uri + Separator + Buton */}
            <div className="flex-1 overflow-y-auto flex flex-col">
              <nav className="px-4 py-4 flex flex-col gap-2">
                <MobileItem 
                  href="/devino-partener" 
                  label="Partner werden" 
                  icon={<PartnerIcon />}
                  onClick={onClose} 
                />
                <MobileItem 
                  href="/support" 
                  label="Support" 
                  icon={<SupportIcon />}
                  onClick={onClose} 
                />
                <MobileItem 
                  href="/termeni-si-conditii" 
                  label="Nutzungsbedingungen" 
                  icon={<TermsIcon />}
                  onClick={onClose} 
                />
                <MobileItem 
                  href="/confidentialitate" 
                  label="Datenschutz" 
                  icon={<PrivacyIcon />}
                  onClick={onClose} 
                />
                <MobileExternalItem 
                  href="https://portal.juravia.at" 
                  label="Gerichtsverfahren" 
                  icon={<ScaleIcon />}
                  onClick={onClose} 
                />
                <MobileExternalItem 
                  href="https://news.juravia.at" 
                  label="Rechtliche Artikel" 
                  icon={<ArticleIcon />}
                  onClick={onClose} 
                />
                <MobileExternalItem 
                  href="https://press.juravia.at" 
                  label="Pressezentrum" 
                  icon={<PressIcon />}
                  onClick={onClose} 
                />
              </nav>

              {/* Separator subtil */}
              <div className="h-px bg-gray-200 mx-6 my-2 shrink-0" />

              {/* Buton Autentificare partener integrat în flux, chiar sub separator */}
              <div className="px-4 py-4 pb-8 shrink-0">
                <Link
                  href="/autentificare-partener"
                  onClick={onClose}
                  className="
                    flex items-center justify-center gap-2 w-full
                    rounded-full bg-[#fde047] px-4 py-3.5 
                    text-[15px] font-semibold text-gray-900 tracking-wide
                    shadow-sm hover:bg-[#facc15] hover:shadow-md
                    active:scale-[0.98] transform-gpu
                    transition-all duration-200 ease-out
                  "
                >
                  <LoginIcon className="h-5 w-5" />
                  <span>Partner-Anmeldung</span>
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---- Subcomponente ---- */
function MobileItem({ href, label, icon, onClick }: { href: string; label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center justify-between px-3 py-4 rounded-lg hover:bg-gray-100 transition-colors group"
    >
      <div className="flex items-center gap-3">
        <span className="text-gray-500 group-hover:text-[#094f41] transition-colors flex items-center justify-center">
          {icon}
        </span>
        <span className="text-[15px] font-medium text-gray-800 group-hover:text-gray-900">{label}</span>
      </div>
      <ChevronRightIcon className="h-5 w-5 text-gray-400" />
    </Link>
  );
}

function MobileExternalItem({ href, label, icon, onClick }: { href: string; label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className="flex items-center justify-between px-3 py-4 rounded-lg hover:bg-gray-100 transition-colors group"
    >
      <div className="flex items-center gap-3">
        <span className="text-gray-500 group-hover:text-[#094f41] transition-colors flex items-center justify-center">
          {icon}
        </span>
        <span className="text-[15px] font-medium text-gray-800 group-hover:text-gray-900">{label}</span>
      </div>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4 text-gray-400 shrink-0">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
      </svg>
    </a>
  );
}

/* ---- Icons ---- */

function ScaleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24px"><path d="m23.883 23.317.1-1.122a3.75 3.75 0 0 0-2.921-4l-3.651-.81.587.732v-5.742a2.627 2.627 0 0 0-2.628-2.626c-.05 0-.05 0-.098.002-1.373-.008-2.517 1.125-2.524 2.53 0 .064 0 .064.003.13l-.001 9.165 1.2-.6-1.477-1.108a2.283 2.283 0 0 0-3.197 3.194l.476.634a.75.75 0 0 0 1.2-.9l-.475-.633a.782.782 0 0 1 1.097-1.094l1.476 1.107a.75.75 0 0 0 1.2-.6v-9.2l-.002-.088a1.043 1.043 0 0 1 1.048-1.038l.075-.001c.622 0 1.127.504 1.127 1.126v5.742a.75.75 0 0 0 .587.732l3.651.811a2.25 2.25 0 0 1 1.753 2.4l-.1 1.123a.75.75 0 1 0 1.494.134M6.75 18.57h-4.5a.75.75 0 0 1-.75-.75V2.25a.75.75 0 0 1 .75-.75h13.5a.75.75 0 0 1 .75.75V7.5a.75.75 0 0 0 1.5 0V2.25A2.25 2.25 0 0 0 15.75 0H2.25A2.25 2.25 0 0 0 0 2.25v15.57a2.25 2.25 0 0 0 2.25 2.25h4.5a.75.75 0 0 0 0-1.5m4.125-12.195a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0m1.5 0a3.375 3.375 0 1 0-6.75 0 3.375 3.375 0 0 0 6.75 0m-1.027 3.17A5.3 5.3 0 0 0 8.998 9a5.235 5.235 0 0 0-4.93 3.502 5.3 5.3 0 0 0-.306 1.744.75.75 0 0 0 1.5.008c.002-.427.077-.85.22-1.252a3.74 3.74 0 0 1 3.52-2.502 3.8 3.8 0 0 1 1.684.39.75.75 0 0 0 .662-1.345M4.5 15h6a.75.75 0 0 0 0-1.5h-6a.75.75 0 0 0 0 1.5"></path></svg>
  );
}

function SupportIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24px"><path d="M9.75 9a2.25 2.25 0 1 1 3 2.122 2.25 2.25 0 0 0-1.5 2.122v1.006a.75.75 0 0 0 1.5 0v-1.006c0-.318.2-.602.5-.708A3.75 3.75 0 1 0 8.25 9a.75.75 0 1 0 1.5 0M12 16.5a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5M22.5 12c0 5.799-4.701 10.5-10.5 10.5S1.5 17.799 1.5 12 6.201 1.5 12 1.5 22.5 6.201 22.5 12m1.5 0c0-6.627-5.373-12-12-12S0 5.373 0 12s5.373 12 12 12 12-5.373 12-12"></path></svg>
  );
}

function PartnerIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24px"><path d="m15.15 9.299-3.981 5.308-2.389-2.388a.75.75 0 1 0-1.06 1.06l2.389 2.388a1.5 1.5 0 0 0 2.26-.16L16.35 10.2a.75.75 0 1 0-1.2-.9zm-3.836-7.472a.88.88 0 0 1 1.372 0l1.511 1.88a2.38 2.38 0 0 0 2.112.877l2.4-.261a.88.88 0 0 1 .974.971l-.262 2.402a2.38 2.38 0 0 0 .877 2.112l1.88 1.512a.88.88 0 0 1 0 1.37l-1.885 1.504a2.38 2.38 0 0 0-.878 2.114l.261 2.4a.88.88 0 0 1-.97.974l-2.403-.262a2.38 2.38 0 0 0-2.112.877l-1.506 1.873a.88.88 0 0 1-1.37 0l-1.511-1.88a2.38 2.38 0 0 0-2.113-.876l-2.4.261a.88.88 0 0 1-.974-.97l.262-2.403a2.38 2.38 0 0 0-.876-2.113l-1.88-1.51a.88.88 0 0 1 0-1.371l1.88-1.513a2.38 2.38 0 0 0 .876-2.111l-.261-2.4a.88.88 0 0 1 .97-.974l2.403.262a2.38 2.38 0 0 0 2.113-.876l1.51-1.867zM10.147.885l-1.511 1.87a.88.88 0 0 1-.784.325l-2.399-.26a2.38 2.38 0 0 0-2.626 2.629l.26 2.397a.88.88 0 0 1-.323.78L.883 10.139a2.38 2.38 0 0 0 0 3.709l1.88 1.51a.88.88 0 0 1 .324.782l-.26 2.4a2.378 2.378 0 0 0 2.63 2.626l2.396-.26a.88.88 0 0 1 .781.324l1.511 1.88a2.378 2.378 0 0 0 3.71 0l1.506-1.874a.88.88 0 0 1 .78-.324l2.4.26a2.378 2.378 0 0 0 2.626-2.628l-.26-2.398a.88.88 0 0 1 .324-.782l1.885-1.503a2.38 2.38 0 0 0 .002-3.71l-1.881-1.513a.88.88 0 0 1-.324-.78l.26-2.4a2.38 2.38 0 0 0-2.628-2.626l-2.398.26a.88.88 0 0 1-.78-.323L13.855.887a2.38 2.38 0 0 0-3.709 0z"></path></svg>
  );
}

function ArticleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24px"><path d="M1.5 6.75h21a.75.75 0 0 0 0-1.5h-21a.75.75 0 0 0 0 1.5m1.466 11.474 3.75-12H5.284l3.75 12a.75.75 0 0 0 1.432-.448l-3.75-12c-.22-.701-1.213-.701-1.432 0l-3.75 12a.75.75 0 0 0 1.432.448M9.75 18a3.75 3.75 0 1 1-7.5 0l-.75.75h9zm1.5 0a.75.75 0 0 0-.75-.75h-9a.75.75 0 0 0-.75.75 5.25 5.25 0 1 0 10.5 0m3.716.224 3.75-12h-1.432l3.75 12a.75.75 0 0 0 1.432-.448l-3.75-12c-.22-.701-1.213-.701-1.432 0l-3.75 12a.75.75 0 0 0 1.432.448M21.75 18a3.75 3.75 0 1 1-7.5 0l-.75.75h9zm1.5 0a.75.75 0 0 0-.75-.75h-9a.75.75 0 0 0-.75.75 5.25 5.25 0 1 0 10.5 0M12.75 6V1.5a.75.75 0 0 0-1.5 0V6a.75.75 0 0 0 1.5 0"></path></svg>
  );
}

function TermsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24px"><path d="M22.5 17.25a5.25 5.25 0 1 1-10.5 0 5.25 5.25 0 0 1 10.5 0m1.5 0a6.75 6.75 0 1 0-13.5 0 6.75 6.75 0 0 0 13.5 0m-6 3v-3a.75.75 0 0 0-1.5 0v3a.75.75 0 0 0 1.5 0m-.75-6.689a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5M3.75 7.5h10.5a.75.75 0 0 0 0-1.5H3.75a.75.75 0 0 0 0 1.5m0 4.5h6a.75.75 0 0 0 0-1.5h-6a.75.75 0 0 0 0 1.5m0 4.5H7.5a.75.75 0 0 0 0-1.5H3.75a.75.75 0 0 0 0 1.5m3.75 3H2.25a.75.75 0 0 1-.75-.75V2.25a.75.75 0 0 1 .75-.75h10.629a.75.75 0 0 1 .53.22l2.871 2.87a.75.75 0 0 1 .219.53V7.5a.75.75 0 0 0 1.5 0V5.121a2.25 2.25 0 0 0-.659-1.59L14.47.659A2.25 2.25 0 0 0 12.88 0H2.25A2.25 2.25 0 0 0 0 2.25v16.5A2.25 2.25 0 0 0 2.25 21H7.5a.75.75 0 0 0 0-1.5"></path>
    </svg>
  );
}

function PrivacyIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24px"><path d="M20.973 8.239a2.996 2.996 0 0 1-2.998-2.994v-.02a.75.75 0 0 0-1.207-.6 2.97 2.97 0 0 1-1.797.614 2.997 2.997 0 0 1-2.754-4.182.75.75 0 0 0-.72-1.045C4.883.28-.262 5.86.007 12.476c.268 6.615 5.849 11.76 12.464 11.492 6.615-.269 11.76-5.85 11.492-12.464a12 12 0 0 0-.562-3.172.75.75 0 0 0-1.064-.434c-.421.222-.89.339-1.366.341zm.003 1.5a4.46 4.46 0 0 0 2.06-.515l-.35-.663-.714.229c.288.898.453 1.832.491 2.774.235 5.788-4.266 10.67-10.054 10.905-5.787.235-10.67-4.266-10.905-10.054C1.27 6.628 5.771 1.745 11.558 1.51l-.03-.749-.689-.296a4.497 4.497 0 0 0 4.135 6.274 4.47 4.47 0 0 0 2.708-.924l-.457-.595-.75-.005v.03a4.496 4.496 0 0 0 4.498 4.494zm-12.003.75a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m1.5 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0m4.5 6.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0m1.5 0a2.25 2.25 0 1 0-4.5 0 2.25 2.25 0 0 0 4.5 0m-9.373 0a.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5 1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5m6.058-6.755a.375.375 0 1 1 .31-.43.376.376 0 0 1-.31.43h-.002a.75.75 0 0 0-.236-1.48h-.005a1.124 1.124 0 1 0 .364 2.22 1.125 1.125 0 0 0-.361-2.22.75.75 0 0 0 .24 1.48m6 3a.375.375 0 1 1-.12-.74.375.375 0 0 1 .12.74.75.75 0 0 0-.24-1.48 1.125 1.125 0 1 0 .361 2.22 1.125 1.125 0 0 0-.361-2.22.75.75 0 0 0 .24 1.48"></path>
    </svg>
  );
}

function PressIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24px" data-rtl-flip="true"><path d="M22.5 6v14.25a1.5 1.5 0 0 1-3 0V3A2.25 2.25 0 0 0 17.25.75h-15A2.25 2.25 0 0 0 0 3v17.25a3 3 0 0 0 3 3h18a.75.75 0 0 0 0-1.5H3a1.5 1.5 0 0 1-1.5-1.5V3a.75.75 0 0 1 .75-.75h15A.75.75 0 0 1 18 3v17.25a3 3 0 1 0 6 0V6a.75.75 0 0 0-1.5 0m-18 9.75H15a.75.75 0 0 0 0-1.5H4.5a.75.75 0 0 0 0 1.5m0 3h6a.75.75 0 0 0 0-1.5h-6a.75.75 0 0 0 0 1.5m9.75-10.5v2.25h-9V6h9zm1.5 0V6a1.5 1.5 0 0 0-1.5-1.5h-9A1.5 1.5 0 0 0 3.75 6v4.5a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5z"></path>
    </svg>
  );
}

// UI Base Icons
function LoginIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" y1="12" x2="3" y2="12" />
    </svg>
  );
}

function CloseIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 6l12 12M6 18L18 6" />
    </svg>
  );
}

function ChevronRightIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
