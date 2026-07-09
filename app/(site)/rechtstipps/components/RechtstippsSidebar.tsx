// app/(site)/rechtstipps/components/RechtstippsSidebar.tsx
// Server component. Desktop-only press/news sidebar: popular articles (blue
// links) and the top contributing lawyers. No calendar, no categories, no tags
// (those live only in the top nav). No client logic, no animations.

import Link from "next/link";
import Image from "next/image";
import { SECTION_PATH } from "../seo";
import { type UiArticleCard, type UiTopAuthor, formatDate } from "../data";
import { VerifiedLawyerBadge } from "./VerifiedLawyerBadge";

export function RechtstippsSidebar({
  popular,
  topAuthors,
}: {
  popular: UiArticleCard[];
  topAuthors: UiTopAuthor[];
}) {
  if (!popular.length && !topAuthors.length) return null;

  return (
    <div className="space-y-9">
      {/* Beliebte Artikel — simple blue links */}
      {popular.length > 0 && (
        <section aria-labelledby="sb-popular">
          <h2 id="sb-popular" className="border-b border-border pb-3 text-[15px] font-bold tracking-tight text-text-primary">
            Beliebte Artikel
          </h2>
          <ul className="mt-4 space-y-3.5">
            {popular.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`${SECTION_PATH}/${a.slug}`}
                  className="text-[13.5px] font-semibold leading-snug text-focus hover:underline"
                >
                  {a.title}
                </Link>
                <div className="mt-1 text-[11.5px] text-placeholder">
                  {a.categoryName} ·{" "}
                  <time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time> · {a.readingTime}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Top Anwälte, die Rechtstipps veröffentlichen */}
      {topAuthors.length > 0 && (
        <section aria-labelledby="sb-authors">
        <h2 id="sb-authors" className="border-b border-border pb-3 text-[15px] font-bold tracking-tight text-text-primary">
          Top Anwälte, die Rechtstipps veröffentlichen
        </h2>
        <ol className="mt-4 space-y-3">
          {topAuthors.map(({ author, count }, i) => (
            <li key={author.slug ?? author.name} className="flex items-center gap-3">
              <span aria-hidden="true" className="w-5 shrink-0 text-center text-[13px] font-bold text-border">
                {i + 1}
              </span>
              {author.avatarUrl ? (
                <span className="relative inline-flex h-7 w-7 shrink-0 overflow-hidden rounded-full bg-[#f6f8f7]">
                  <Image
                    src={author.avatarUrl}
                    alt={author.name}
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                  style={{ background: author.avatarBg }}
                >
                  {author.initials}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <Link
                    href={author.profileUrl}
                    className="truncate text-[13px] font-semibold text-text-primary hover:text-header hover:underline"
                  >
                    {author.name}
                  </Link>
                  {author.verified && <VerifiedLawyerBadge className="h-3.5 w-3.5 shrink-0" />}
                </div>
                <div className="truncate text-[11.5px] text-placeholder">
                  {author.role ? `${author.role} · ` : ""}{count} Beiträge
                </div>
              </div>
            </li>
          ))}
        </ol>
        </section>
      )}
    </div>
  );
}
