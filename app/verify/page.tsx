// app/verify/page.tsx
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Verifică-ți emailul",
  description: "Te rugăm să îți verifici inbox-ul pentru a confirma adresa de email.",
};

export default function VerifyPage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <div className="rounded-2xl border border-gray-200 p-8 shadow-sm">
        <h1 className="mb-3 text-2xl font-semibold text-[#08311f]">
          Verifică-ți emailul
        </h1>
        <p className="text-[15px] text-black/80">
          Ți-am trimis un email cu un link de confirmare. Deschide-l și urmează pașii
          pentru a-ți activa contul. Dacă nu îl vezi în câteva minute, verifică și
          folderul <span className="font-medium">Spam</span> / <span className="font-medium">Promotions</span>.
        </p>

        <div className="mt-6 space-y-2 text-sm text-black/70">
          <p>Ai scris emailul greșit sau nu a venit mesajul?</p>
          <ul className="list-inside list-disc space-y-1">
            <li>Asigură-te că adresa introdusă este corectă.</li>
            <li>Reîncearcă înregistrarea cu aceeași adresă, dacă e necesar.</li>
          </ul>
        </div>

        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-[#0a2d1d] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#08311f]"
          >
            Înapoi la prima pagină
          </Link>
        </div>
      </div>
    </main>
  );
}
