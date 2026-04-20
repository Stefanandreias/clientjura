// app/email/verify/[uid]/[token]/page.tsx
// IMPROVED VERSION with better error handling and both 'detail' and 'message' support
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api/api";

export default function EmailVerifyPage() {
  const { uid, token } = useParams<{ uid: string; token: string }>();
  const router = useRouter();

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    let alive = true;
    
    (async () => {
      // Validate parameters
      if (!uid || !token) {
        if (!alive) return;
        setStatus("error");
        setMessage("Link de verificare invalid. Parametrii lipsesc.");
        return;
      }

      setStatus("loading");

      try {
        const res = await api.verifyEmail(uid, token);
        if (!alive) return;

        setStatus("success");
        // Check both 'detail' and 'message' for compatibility
        const successMsg = res?.detail || res?.message || "Email verificat cu succes!";
        setMessage(successMsg);
        
        // Optional: Auto-redirect after 3 seconds
        // setTimeout(() => router.push('/'), 3000);
        
      } catch (err: any) {
        if (!alive) return;

        const body = err?.body || {};
        
        // Extract error message from various possible fields
        const errorMsg =
          body?.detail ||
          body?.message ||
          body?.error ||
          (body?.errors ? JSON.stringify(body.errors) : null) ||
          err.message ||
          "Link de verificare invalid sau expirat.";
        
        setStatus("error");
        setMessage(errorMsg);
        
        // Log detailed error for debugging (remove in production)
        console.error("Email verification error:", {
          status: err?.status,
          body: body,
          message: errorMsg
        });
      }
    })();
    
    return () => {
      alive = false;
    };
  }, [uid, token, router]);

  return (
    <main className="min-h-screen grid place-items-center bg-white px-6 py-16">
      <div className="max-w-md w-full text-center">
        {status === "loading" && (
          <>
            <div className="mx-auto mb-6 h-10 w-10 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
            <h1 className="text-2xl font-semibold text-gray-900">
              Se verifică adresa de email…
            </h1>
            <p className="mt-3 text-gray-600">
              Te rugăm să aștepți câteva secunde.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center">
              <svg
                className="h-10 w-10 text-emerald-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold text-emerald-700">
              Email verificat!
            </h1>
            <p className="mt-3 text-gray-700">{message}</p>
            <div className="mt-8 space-y-3">
              <Link
                href="/login"
                className="block w-full rounded-full bg-[#0a2d1d] px-6 py-3 text-white font-semibold hover:bg-[#08311f] transition-colors"
              >
                Autentifică-te acum
              </Link>
              <Link
                href="/"
                className="block w-full rounded-full border-2 border-gray-300 px-6 py-3 font-semibold hover:bg-gray-50 transition-colors"
              >
                Mergi la homepage
              </Link>
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-rose-100 flex items-center justify-center">
              <svg
                className="h-10 w-10 text-rose-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold text-rose-700">
              Verificare eșuată
            </h1>
            <p className="mt-3 text-gray-700">{message}</p>
            <div className="mt-8 flex items-center justify-center gap-3 flex-wrap">
              <button
                onClick={() => {
                  setStatus("idle");
                  router.refresh();
                }}
                className="inline-flex items-center justify-center rounded-full border-2 border-gray-900 px-6 py-3 font-semibold hover:bg-gray-50 transition-colors"
              >
                Reîncearcă
              </button>
              <Link
                href="/resend-verification"
                className="inline-flex items-center justify-center rounded-full bg-[#0a2d1d] px-6 py-3 text-white font-semibold hover:bg-[#08311f] transition-colors"
              >
                Cere link nou
              </Link>
            </div>
            <div className="mt-4">
              <Link
                href="/"
                className="text-sm text-gray-600 hover:text-gray-900 underline"
              >
                Înapoi acasă
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}