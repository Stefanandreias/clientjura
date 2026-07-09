// app/(site)/rechtstipps/components/ArticleCard.tsx
// Server component. Compact, press/editorial-style article card: cover on top,
// category eyebrow, title, excerpt and author meta. The title is a stretched
// link (whole card clickable); the author name is a separate profile link.
// No hover movement/scale/shadow — only a subtle title colour change.

import Link from "next/link";
import Image from "next/image";
import { SECTION_PATH } from "../seo";
import { type UiArticleCard, formatDate, coverSrc } from "../data";
import { VerifiedLawyerBadge } from "./VerifiedLawyerBadge";

export function ArticleCard({ article }: { article: UiArticleCard }) {
  const author = article.author;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white">
      {/* Cover (validated src — never null/empty) */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#f6f8f7]">
        <Image
          src={coverSrc(article)}
          alt={`Symbolbild zum Thema ${article.categoryName}: ${article.title}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-header">
          {article.categoryName}
        </span>

        <h3 className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-text-primary">
          <Link
            href={`${SECTION_PATH}/${article.slug}`}
            title={article.title}
            className="after:absolute after:inset-0 after:content-[''] focus:outline-none focus-visible:underline group-hover:text-header"
          >
            {article.title}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-placeholder">
          {article.excerpt}
        </p>

        <div className="mt-3.5 flex items-center gap-2 border-t border-border-light pt-3">
          {author &&
            (author.avatarUrl ? (
              <span className="relative inline-flex h-6 w-6 shrink-0 overflow-hidden rounded-full bg-[#f6f8f7]">
                <Image
                  src={author.avatarUrl}
                  alt={author.name}
                  fill
                  sizes="24px"
                  className="object-cover"
                />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                style={{ background: author.avatarBg }}
              >
                {author.initials}
              </span>
            ))}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              {author ? (
                <Link
                  href={author.profileUrl}
                  className="relative z-10 truncate text-[12px] font-semibold text-text-primary hover:text-header hover:underline"
                >
                  {author.name}
                </Link>
              ) : (
                <span className="truncate text-[12px] font-semibold text-text-primary">
                  Juravia Redaktion
                </span>
              )}
              {author?.verified && <VerifiedLawyerBadge className="h-3.5 w-3.5 shrink-0" />}
            </div>
            <div className="truncate text-[11px] text-placeholder">
              <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> ·{" "}
              {article.readingTime}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
