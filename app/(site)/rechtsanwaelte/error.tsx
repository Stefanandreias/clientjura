"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // ✅ REZOLVARE: Folosim variabila 'error' pentru debugging
  // Asta face ca eroarea "value never used" să dispară.
  if (error) {
    console.error("Fehler erfasst:", error);
  }

  return (
    <section className="container mx-auto px-4 flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
      <div className="bg-red-50 p-4 rounded-full">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="w-10 h-10 text-red-500"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
          />
        </svg>
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-gray-900">
          Ups! Etwas ist schiefgelaufen.
        </h1>
        <p className="text-gray-500 max-w-md mx-auto">
          Es ist ein unerwarteter Fehler aufgetreten. Bitte versuchen Sie es erneut.
        </p>
      </div>

      <button
        onClick={() => reset()}
        className="px-6 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
      >
        Seite erneut laden
      </button>
    </section>
  );
}
