// app/(site)/anwaelte/[slug]/not-found.tsx
import Link from "next/link";

export default function LawyerNotFound() {
  return (
    <div className="max-w-277.5 mx-auto px-4 py-24">
      <div className="text-center">
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">
            Der Anwalt wurde nicht gefunden
          </h2>
          <p className="text-gray-600">
            Es tut uns leid, aber der Anwalt, den Sie suchen, existiert nicht oder wurde entfernt.
          </p>
        </div>

        <Link
          href="/rechtsanwaelte"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Zurück zur Anwaltliste
        </Link>
      </div>
    </div>
  );
}
