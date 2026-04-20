"use client";

import React, { useState } from "react";
import Header from "@/components/global/Header";
import { Turnstile } from "@marsidev/react-turnstile";
import { api } from "@/lib/api/api";

type Step = "intro" | "identify" | "select_method";

export default function RecoveryPage() {
  const [step, setStep] = useState<Step>("intro");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string>("");

  // Folosim o variabilă constantă pentru site key pentru a evita eroarea de tip 'process'
  const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

  const handleIdentify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!turnstileToken) {
      setError("Vă rugăm să finalizați verificarea de securitate.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await (api as any).checkRecoveryMethods(email, turnstileToken);
      console.log("Metode primite:", res);
      setStep("select_method");
    } catch (err: any) {
      setError(err.message || "A apărut o eroare la verificarea contului.");
    } finally {
      setLoading(false);
    }
  };

  const progress = step === "intro" ? 0 : step === "identify" ? 25 : 50;

  return (
    <div className="min-h-screen bg-white text-black font-sans">
      <Header />

      {/* Progress Bar folosind clase canonice: h-0.5 în loc de h-[2px] */}
      <div className="w-full h-0.5 bg-gray-100">
        <div 
          className="h-full bg-focus transition-all duration-700 ease-in-out" 
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Container principal folosind max-w-275 (1100px) și max-w-100 (400px) */}
      <main className="max-w-275 mx-auto px-4 py-16 flex flex-col items-center">
        <div className="w-full max-w-100">
          
          {/* STEP 0: INTRO */}
          {step === "intro" && (
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">Nu reușiți să vă autentificați?</h1>
              <p className="text-base text-gray-600 mb-10">
                Introduceți e-mailul asociat contului Juravia pentru a continua.
              </p>
              <button 
                onClick={() => setStep("identify")}
                className="w-full bg-focus text-white py-3.5 rounded-lg font-semibold"
              >
                Începeți recuperarea contului
              </button>
            </div>
          )}

          {/* STEP 1: IDENTIFY */}
          {step === "identify" && (
            <div className="w-full animate-in fade-in duration-500">
              <h1 className="text-xl font-bold mb-6 text-left">Introduceți adresa de e-mail</h1>
              
              <form onSubmit={handleIdentify} className="space-y-6">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-black">
                    Adresa de e-mail
                  </label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-input-border rounded-lg p-3 text-base outline-none focus:border-focus focus:ring-focus transition-all"
                    placeholder="E-mail"
                    required
                  />
                </div>

                {/* Widget Turnstile cu min-h-16.25 conform sugestiei canonice */}
                <div className="flex justify-center min-h-16.25">
                  <Turnstile 
                    siteKey={SITE_KEY} 
                    onSuccess={(token) => {
                        setTurnstileToken(token);
                        setError(null);
                    }}
                  />
                </div>

                {error && (
                  <div className="flex gap-2 items-center text-error bg-red-50 p-3 rounded-lg border border-red-100">
                    <span className="text-xs font-medium">{error}</span>
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={loading || !turnstileToken || !email}
                  className="w-full bg-focus text-white py-3 rounded-lg font-bold text-sm disabled:opacity-50 transition-all"
                >
                  {loading ? "Se verifică..." : "Continuă"}
                </button>

                <button 
                  type="button"
                  onClick={() => setStep("intro")}
                  className="w-full text-focus text-sm font-medium hover:underline py-2"
                >
                  Înapoi
                </button>
              </form>
            </div>
          )}

          {step === "select_method" && (
            <div className="text-center py-10 italic text-gray-400">
              Pasul 2: Selecție metodă (Aștept confirmare Step 1)
            </div>
          )}

        </div>
      </main>
    </div>
  );
}