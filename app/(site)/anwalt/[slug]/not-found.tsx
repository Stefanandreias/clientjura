import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "404 Seite nicht gefunden - Juravia",
};

export default function LawyerNotFound() {
  return (
    <main className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-white px-4 py-12 sm:px-6">
      <section className="flex w-full max-w-xl flex-col items-center text-center">
        <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.03em] text-text-primary">
          Dieser Anwalt wurde nicht gefunden.
        </h1>
        <p className="mt-4 max-w-lg text-base leading-6 text-[#484848]">
          Das Profil existiert nicht mehr oder der Link ist nicht korrekt.
        </p>
        <Link
          href="/"
          className="mt-8 text-[14px] underline-offset-2 transition-colors hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-404-link focus-visible:ring-offset-2"
          style={{ color: "#008489" }}
        >
          Zur Startseite
        </Link>
      </section>
    </main>
  );
}
