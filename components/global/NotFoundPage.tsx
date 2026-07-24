import Image from "next/image";
import Link from "next/link";

const helpfulLinks = [
  { href: "/", label: "Startseite" },
  { href: "/rechtsanwaelte", label: "Anwälte finden" },
  { href: "/help", label: "Hilfe-Center" },
  { href: "/help/datenschutz", label: "Datenschutz" },
  { href: "/help/impressum", label: "Impressum" },
];

type NotFoundPageProps = {
  hasSiteHeader?: boolean;
};

export default function NotFoundPage({ hasSiteHeader = false }: NotFoundPageProps) {
  const viewportHeight = hasSiteHeader ? "min-h-[calc(100dvh-4rem)]" : "min-h-dvh";
  const containerWidth = hasSiteHeader
    ? "max-w-full xl:max-w-350 px-4 sm:px-6"
    : "max-w-300 px-6 sm:px-10 lg:px-12";

  return (
    <main className={`${viewportHeight} bg-white text-[#484848]`}>
      <div className={`mx-auto flex ${viewportHeight} w-full flex-col py-8 lg:py-10 ${containerWidth}`}>
        {!hasSiteHeader && (
          <Link
            href="/"
            aria-label="Zurück zur Startseite"
            className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-404-link focus-visible:ring-offset-4"
          >
            <Image
              src="https://res.cloudinary.com/dupds8kwc/image/upload/q_auto/f_auto/v1776069522/logo_xyfz6q.png"
              alt=""
              width={36}
              height={36}
              priority
              className="h-9 w-9 object-contain"
            />
            <span className="ml-2 text-xl font-bold text-text-primary">Juravia</span>
          </Link>
        )}

        <section className="grid flex-1 items-center gap-10 py-8 md:grid-cols-[minmax(0,1fr)_minmax(20rem,0.85fr)] md:gap-16">
          <div className="max-w-150">
            <h1 className="text-[88px] font-bold leading-none tracking-[-0.075em] text-[#484848] sm:text-[112px] md:text-[136px]">
              Ups!
            </h1>

            <p className="mt-8 text-[32px] font-normal leading-[1.16] tracking-[-0.035em] text-[#484848]">
              Wir konnten die gesuchte Seite leider nicht finden.
            </p>

            <p className="mt-8 text-base font-semibold text-[#5a5a5a]">
              Fehlercode: 404
            </p>

            <div className="mt-5 text-base leading-6 text-[#484848]">
              <p>Hier sind einige hilfreiche Links:</p>
              <nav aria-label="Hilfreiche Links">
                <ul className="mt-1">
                  {helpfulLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-[14px] underline-offset-2 transition-colors hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-404-link focus-visible:ring-offset-2"
                        style={{ color: "#008489" }}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>

          <div className="flex justify-center md:justify-end">
            <Image
              src="/assets/404.svg"
              alt="Illustration einer verlorenen Seite"
              width={640}
              height={480}
              priority
              className="h-auto w-full max-w-[26rem]"
            />
          </div>
        </section>
      </div>
    </main>
  );
}
