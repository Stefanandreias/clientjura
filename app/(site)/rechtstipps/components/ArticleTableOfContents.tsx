// app/(site)/rechtstipps/components/ArticleTableOfContents.tsx
// Server component. Plain anchor links to the article's section headings — no
// scroll-spy, no active state, no client JS. Subtle and professional.

type TocItem = { id: string; label: string };

export function ArticleTableOfContents({ items }: { items: TocItem[] }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Inhaltsverzeichnis">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-placeholder">
        In diesem Artikel
      </p>
      <ul className="mt-3 space-y-1 border-l border-border">
        {items.map((t) => (
          <li key={t.id}>
            <a
              href={`#${t.id}`}
              className="-ml-px block border-l-2 border-transparent py-1.5 pl-3.5 text-[13.5px] leading-snug text-placeholder no-underline transition-colors hover:border-header hover:text-text-primary"
            >
              {t.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
