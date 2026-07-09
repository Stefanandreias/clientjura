// app/(site)/rechtstipps/components/ShareBar.tsx
// Server component. Static, server-rendered share actions — LinkedIn, WhatsApp
// and Email are plain anchor links; Print is inert button-styled UI (no JS);
// the article link is shown in a read-only field for manual copying. No client
// code, no useState, no navigator.clipboard.

const iconBtn =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white text-text-primary transition-colors hover:border-header hover:text-header focus:outline-none focus-visible:ring-2 focus-visible:ring-focus";

export function ShareBar({ url, title }: { url: string; title: string }) {
  const enc = encodeURIComponent;
  const linkedin = `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`;
  const whatsapp = `https://wa.me/?text=${enc(`${title} ${url}`)}`;
  const mail = `mailto:?subject=${enc(title)}&body=${enc(url)}`;

  return (
    <section aria-label="Artikel teilen" className="mt-5 flex flex-wrap items-center gap-3">
      <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-placeholder">
        Teilen
      </span>

      <div className="flex items-center gap-2">
        <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="Auf LinkedIn teilen" className={iconBtn}>
          <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="currentColor" aria-hidden="true">
            <path d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0zM.5 8h4V24h-4zM8 8h3.8v2.2h.05C12.4 8.9 14 8 16 8c4 0 5 2.6 5 6V24h-4v-7c0-1.7 0-4-2.4-4s-2.8 1.9-2.8 3.8V24H8z" />
          </svg>
        </a>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Über WhatsApp teilen" className={iconBtn}>
          <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.4-6c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.7.9-.3.2-.5.1a6.5 6.5 0 0 1-1.9-1.2 7.2 7.2 0 0 1-1.3-1.7c-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4c0-.1-.5-1.3-.7-1.7s-.4-.4-.5-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4 4.6 4.6 0 0 0 2.8.6 2.4 2.4 0 0 0 1.6-1.1 2 2 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3z" />
          </svg>
        </a>
        <a href={mail} aria-label="Per E-Mail teilen" className={iconBtn}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M4 7l8 6 8-6" />
          </svg>
        </a>
        {/* Print — static UI for now (no client JS) */}
        <button type="button" aria-label="Drucken" className={iconBtn}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 9V3h12v6" />
            <path d="M6 18H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-1" />
            <rect x="7" y="15" width="10" height="6" rx="1" />
          </svg>
        </button>
      </div>

      {/* Article link — read-only, manual copy (no JS) */}
      <div className="flex min-w-0 flex-1 basis-full items-center gap-2 rounded-lg border border-border bg-[#fafafa] px-3 py-2 sm:basis-auto">
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-placeholder" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
          <path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
        </svg>
        <label htmlFor="rt-share-url" className="sr-only">
          Artikel-Link
        </label>
        <input
          id="rt-share-url"
          type="text"
          readOnly
          value={url}
          className="min-w-0 flex-1 truncate bg-transparent text-[13px] text-placeholder focus:outline-none"
        />
      </div>
    </section>
  );
}
