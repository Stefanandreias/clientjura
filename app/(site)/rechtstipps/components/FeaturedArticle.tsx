// app/(site)/rechtstipps/components/FeaturedArticle.tsx
// Server component. Image-led featured article (news hero): large cover on the
// left, text on the right. Stretched title link; separate author profile link.

import Link from "next/link";
import Image from "next/image";
import { SECTION_PATH } from "../seo";
import { type UiArticleCard, formatDate, coverSrc } from "../data";
import { VerifiedLawyerBadge } from "./VerifiedLawyerBadge";

export function FeaturedArticle({ article }: { article: UiArticleCard }) {
  const author = article.author;

  return (
    <article className="group relative grid overflow-hidden rounded-2xl border border-border bg-white md:grid-cols-2">
      {/* Cover */}
      <div className="relative aspect-[16/10] w-full bg-[#f6f8f7] md:aspect-auto md:min-h-[340px]">
        <Image
          src={coverSrc(article)}
          alt={`Symbolbild zum Thema ${article.categoryName}: ${article.title}`}
          fill
          sizes="(max-width: 768px) 100vw, 700px"
          className="object-cover"
          priority
        />
      </div>

      {/* Text */}
      <div className="flex flex-col justify-center p-7 sm:p-10">
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-header">
            {article.categoryName}
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-placeholder">
            Empfohlen
          </span>
        </div>

        <h2 className="mt-3 text-[clamp(22px,2.6vw,32px)] font-bold leading-tight tracking-tight text-text-primary">
          <Link
            href={`${SECTION_PATH}/${article.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus:outline-none focus-visible:underline group-hover:text-header"
          >
            {article.title}
          </Link>
        </h2>

        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-placeholder">
          {article.excerpt}
        </p>

        <div className="mt-6 flex items-center gap-2.5">
          {author &&
            (author.avatarUrl ? (
              <span className="relative inline-flex h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[#f6f8f7]">
                <Image
                  src={author.avatarUrl}
                  alt={author.name}
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
                style={{ background: author.avatarBg }}
              >
                {author.initials}
              </span>
            ))}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              {author && (
                <Link
                  href={author.profileUrl}
                  className="relative z-10 text-[13px] font-semibold text-text-primary hover:text-header hover:underline"
                >
                  {author.name}
                </Link>
              )}
              {author?.verified && <VerifiedLawyerBadge className="h-3.5 w-3.5 shrink-0" />}
            </div>
            <div className="text-[12px] text-placeholder">
              <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> ·{" "}
              {article.readingTime} Lesezeit
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
