"use client";

import { useEffect, useRef, useState, useMemo, forwardRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import dynamic from "next/dynamic";
import { isValidPhoneNumber } from "react-phone-number-input";
// Steaguri locale (bundled cu pachetul) ca să NU mai încărcăm SVG-uri remote
// de pe purecatamphetamine.github.io (evită blocajul CSP img-src).
import flags from "react-phone-number-input/flags";
import { useAuth, type GoogleLoginResult } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import OtpScreen from './auth/OtpScreen';
import { api } from "@/lib/api/api";
import { TokenStorage } from "@/lib/cookies/token-storage";

/* Lazy-load pentru a reduce bundle-ul client */
const PhoneInput = dynamic(() => import("react-phone-number-input"), { ssr: false });

const PlainInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function PlainInput(
  props,
  ref
) {
  return (
    <input
      ref={ref}
      {...props}
      className={
        "w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 focus:border-0 shadow-none py-1.5 text-base " +
        (props.className || "")
      }
    />
  );
});

type View = "provider" | "signin" | "signup" | "otp";

type AuthMobileProps = {
  open: boolean;
  onClose: () => void;
  onReady?: () => void;
};

/* canal intern ca să putem închide modalul din forme */
let __closeAuthModal: null | (() => void) = null;

/* ---- Google Identity Services (GIS) ---- */
declare global {
  interface Window {
    google?: any;
  }
}

export default function AuthMobile({ open, onClose, onReady }: AuthMobileProps) {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [view, setView] = useState<View>("provider");

  /* ---- Auth context ---- */
  const { googleLogin, refreshUser } = useAuth();

  /* ---- GIS state ---- */
  const [gisReady, setGisReady] = useState(false);
  const [gisBusy, setGisBusy] = useState(false);
  const [gisError, setGisError] = useState<string | null>(null);
  const tokenClientRef = useRef<any>(null);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
  const scopes = useMemo(() => (process.env.NEXT_PUBLIC_GOOGLE_SCOPES || "email profile").trim(), []);
  const promptParam = useMemo(() => (process.env.NEXT_PUBLIC_GOOGLE_PROMPT || "select_account").trim(), []);

  /* ---- OTP state (UI only) ---- */
  const [otpEmail, setOtpEmail] = useState<string | undefined>(undefined);
  const [otpSeconds, setOtpSeconds] = useState<number>(60);
  const [verificationToken, setVerificationToken] = useState<string | null>(null);

  /* Blochează scroll + Escape */
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current?.();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /* Reset view + onReady o singură dată la deschidere */
  useEffect(() => {
    if (!open) return;
    setView("provider");
    __closeAuthModal = () => onCloseRef.current?.();
    let ran = false;
    requestAnimationFrame(() => {
      if (!ran) {
        onReady?.();
        ran = true;
      }
    });
    return () => {
      __closeAuthModal = null;
    };
  }, [open, onReady]);

  /* Focus first input când intri pe signin/signup/otp */
  useEffect(() => {
    if (view === "signin" || view === "signup" || view === "otp") {
      const id = setTimeout(() => {
        const el = panelRef.current?.querySelector<HTMLElement>("input,button,select,textarea");
        el?.focus();
      }, reduce ? 0 : 120);
      return () => clearTimeout(id);
    }
  }, [view, reduce]);

  /* Focus trap simplu */
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
      'a,button,input,textarea,select,[tabindex]:not([tabindex="-1"])'
    );
    if (!nodes?.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const go = (next: View) => setView(next);

  const fast = reduce ? 0 : 0.16;
  const faster = reduce ? 0 : 0.12;
  const duration = reduce ? 0 : 0.25;

  /* ---- Initializează GIS instant sau prin polling ---- */
  useEffect(() => {
    let mounted = true;

    if (!open) return;

    if (!clientId) {
      setGisError("NEXT_PUBLIC_GOOGLE_CLIENT_ID fehlt in der .env-Datei.");
      return;
    }

    const initGis = () => {
      try {
        tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: scopes,
          prompt: promptParam,
          callback: () => {},
          error_callback: (error: any) => {
            setGisBusy(false); // Oprește efectul de loading imediat
            
            // Dacă vrei să afișezi și un mesaj când anulează:
            if (error?.type === 'popup_closed') {
              setGisError("Der Login wurde abgebrochen.");
            }
          }
        });
        setGisReady(true);
        setGisError(null);
      } catch (e: any) {
        setGisError(e?.message || "Fehler beim Initialisieren von Google Sign-In.");
      }
    };

    // Verificăm dacă a fost descărcat de layout.tsx
    if (window.google?.accounts?.oauth2) {
      initGis();
    } else {
      // Dacă nu a terminat de descărcat, verificăm la fiecare 100ms
      const checkInterval = setInterval(() => {
        if (window.google?.accounts?.oauth2) {
          clearInterval(checkInterval);
          if (mounted) initGis();
        }
      }, 100);

      // Oprește verificarea după 5 secunde ca să nu ruleze la infinit
      setTimeout(() => clearInterval(checkInterval), 5000);
    }

    return () => {
      mounted = false;
      setGisBusy(false);
    };
  }, [open, clientId, scopes, promptParam]);

  /* ---- Click „Weiter mit Google" ---- */
  const onGoogleClick = async () => {
    setGisError(null);
    if (!gisReady || !tokenClientRef.current) {
      setGisError("Google Sign-In ist noch nicht bereit.");
      return;
    }

    tokenClientRef.current.callback = async (resp: any) => {
      try {
        if (!resp || resp.error || !resp.access_token) {
          throw new Error(resp?.error_description || "Kein Access-Token von Google erhalten.");
        }
        setGisBusy(true);

        const result = (await googleLogin(resp.access_token)) as GoogleLoginResult;

        if (!result.success && result.require2FA) {
          setVerificationToken(result.verificationToken ?? null);
          setOtpEmail(result.emailMasked);
          setOtpSeconds(result.cooldownSeconds ?? 60);
          setView("otp");
          return; 
        }

        if (result.success) {
          __closeAuthModal?.();
          return;
        }

        throw new Error(result.error || result.detail || "Google-Anmeldung fehlgeschlagen.");
      } catch (e: any) {
        setGisError(e?.message || "Google-Anmeldung fehlgeschlagen.");
      } finally {
        setGisBusy(false);
      }
    };

    try {
      setGisBusy(true);
      tokenClientRef.current.requestAccessToken();
    } catch (e: any) {
      setGisBusy(false);
      setGisError(e?.message || "Das Google-Fenster konnte nicht geöffnet werden.");
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Authentifizierung"
          className="fixed inset-0 z-9999"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: faster } }}
          exit={{ opacity: 0, transition: { duration: faster } }}
        >
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            role="presentation"
            onClick={onClose}
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: faster } }}
            exit={{ opacity: 0, transition: { duration: faster } }}
          />

          {/* Panoul */}
          <motion.div
            ref={panelRef}
            onKeyDown={onKeyDown}
            className="absolute inset-0 lg:inset-auto lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 flex flex-col bg-white lg:w-full lg:max-w-117.5 lg:max-height-[90vh] lg:rounded-xl"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1, transition: { duration, ease: "easeOut" } }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration, ease: "easeIn" } }}
          >
            {/* HEADER */}
            <div className={`flex items-center p-4 ${view === "provider" ? "justify-end" : "justify-between"}`}>
              {view !== "provider" && (
                <button
                  onClick={() => setView("provider")}
                  className="cursor-pointer rounded-sm p-2.5 hover:bg-gray-100"
                  aria-label="Zurück"
                  title="Zurück"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24px" data-rtl-flip="true">
                    <path d="M14.09 19.24a.87.87 0 0 1-.64-.27l-6.06-6.06c-.25-.25-.39-.59-.39-.94s.12-.69.36-.94l6.06-6.06a.909.909 0 0 1 1.3 1.27l-.02.02-5.69 5.72 5.72 5.72c.35.35.36.91.02 1.27l-.02.02a.9.9 0 0 1-.64.27"></path>
                  </svg>
                </button>
              )}

              <button
                onClick={onClose}
                className="cursor-pointer rounded-sm p-2.5 hover:bg-gray-100"
                aria-label="Schließen"
                title="Schließen"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20px">
                  <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z"></path>
                </svg>
              </button>
            </div>

            {/* CONȚINUT */}
            <div className="flex-1 px-16 sm:px-8 py-4 sm:py-8">
              <AnimatePresence mode="popLayout">
                {/* ——— PAS 1: Provider ——— */}
                {view === "provider" && (
                  <motion.section
                    key="provider"
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0, transition: { duration: fast } }}
                    exit={{ opacity: 0, x: 14, transition: { duration: fast } }}
                    className="mx-auto w-full max-w-120"
                  >
                    <h1 className="text-2xl leading-8 font-medium text-[#0f1111] mb-6">
                      Bei Ihrem Konto anmelden
                    </h1>

                    <div className="space-y-3">
                      {/* Google */}
                      <button
                        className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-[#d5d9d9] bg-white px-5 py-3 text-[15px] font-semibold hover:bg-[#f7fafa] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        onClick={onGoogleClick}
                        disabled={!gisReady || gisBusy || !clientId}
                        aria-busy={gisBusy}
                        aria-disabled={!gisReady || gisBusy || !clientId}
                      >
                        <svg viewBox="0 0 262 262" aria-hidden="true" width="22" height="22">
                          <path d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027" fill="#4285F4"/>
                          <path d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1" fill="#34A853"/>
                          <path d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782" fill="#FBBC05"/>
                          <path d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251" fill="#EB4335"/>
                        </svg>
                        <span>{gisBusy ? "Wird angemeldet..." : "Weiter mit Google"}</span>
                      </button>

                      {/* Mesaj erori GIS */}
                      {gisError && (
                        <p role="alert" className="text-[13px] text-red-600 text-center">
                          {gisError}
                        </p>
                      )}

                      {/* Email */}
                      <button
                        className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-[#d5d9d9] bg-white px-5 py-3 text-[15px] font-semibold hover:bg-[#f7fafa] transition-colors"
                        onClick={() => go("signin")}
                      >
                        <svg viewBox="0 0 32 32" aria-hidden="true" width="22" height="22">
                          <path d="M30.51 5.88A5.06 5.06 0 0 0 26 3H6a5.06 5.06 0 0 0-4.51 2.88A4.94 4.94 0 0 0 1 8v16a5 5 0 0 0 5 5h20a5 5 0 0 0 5-5V8a4.94 4.94 0 0 0-.49-2.12ZM6 5h20a2.97 2.97 0 0 1 1.77.6L17.95 14a2.98 2.98 0 0 1-3.9 0L4.23 5.6A2.97 2.97 0 0 1 6 5Zm23 19a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a2.97 2.97 0 0 1 .1-.74l9.65 8.27a4.97 4.97 0 0 0 6.5 0l9.65-8.27A2.97 2.97 0 0 1 29 8Z"/>
                        </svg>
                        <span>Weiter mit E-Mail</span>
                      </button>

                      {/* Divider "oder" */}
                      <div className="flex items-center gap-3 py-1">
                        <div className="h-px flex-1 bg-[#e6e6e6]" />
                        <span className="text-[13px] text-[#6b7280] select-none">oder</span>
                        <div className="h-px flex-1 bg-[#e6e6e6]" />
                      </div>

                      {/* Doar link – Konto erstellen */}
                      <p className="text-center text-[13px] text-[#0f1111]/80">
                        Neu bei Enact?{" "}
                        <button
                          type="button"
                          onClick={() => go("signup")}
                          className="text-[#007185] hover:underline cursor-pointer font-medium"
                        >
                          Konto erstellen
                        </button>
                      </p>
                    </div>

                    <p className="mt-6 text-sm text-center text-[#0f1111]/80">
                      Durch Fortfahren stimmen Sie den{" "}
                      <Link href="help/agb" className="text-[#007185] hover:underline">Nutzungsbedingungen</Link>{" "}
                      und der{" "}
                      <Link href="help/datenschutz" className="text-[#007185] hover:underline">
                        Datenschutz- und Cookie-Richtlinie
                      </Link>{" "}
                      zu.
                    </p>
                  </motion.section>
                )}

                {/* ——— PAS 2: Parolă ——— */}
                {view === "signin" && (
                  <motion.section
                    key="signin"
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0, transition: { duration: fast } }}
                    exit={{ opacity: 0, x: 14, transition: { duration: fast } }}
                    className="mx-auto w-full max-w-120"
                  >
                    <h1 className="text-2xl leading-8 font-medium text-black mb-4">Anmelden</h1>
                    <SignInForm
                      onRequireOTP={(email) => {
                        setOtpEmail(email);
                        setOtpSeconds(53);
                        setView("otp");
                      }}
                    />

                    <div className="mt-8 flex items-center gap-4 text-[#565959] text-sm">
                      <div className="h-px flex-1 bg-gray-300" />
                      <span>Neu bei Enact?</span>
                      <div className="h-px flex-1 bg-gray-300" />
                    </div>

                    <button
                      onClick={() => setView("signup")}
                      className="mt-4 w-full h-10 rounded-full border border-[#d5d9d9] bg-white hover:bg-[#f7fafa] text-black text-sm font-medium transition-colors"
                    >
                      Enact-Konto erstellen
                    </button>
                  </motion.section>
                )}

                {/* ——— Create account ——— */}
                {view === "signup" && (
                  <motion.section
                    key="signup"
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0, transition: { duration: fast } }}
                    exit={{ opacity: 0, x: 14, transition: { duration: fast } }}
                    className="mx-auto w-full max-w-130"
                  >
                    <h1 className="text-2xl leading-8 font-medium text-black mb-4">Konto erstellen</h1>
                    <SignUpForm />

                    <div className="mt-6 border-t border-gray-300 pt-4">
                      <p className="text-[15px] text-[#0f1111]">
                        Haben Sie bereits ein Konto?{" "}
                        <button
                          type="button"
                          onClick={() => setView("signin")}
                          className="text-[#007185] hover:text-[#c7511f] font-medium"
                        >
                          Anmelden
                        </button>
                      </p>
                    </div>
                  </motion.section>
                )}

                {/* ——— PAS 3: OTP ——— */}
                {view === "otp" && (
                  <motion.section
                    key="otp"
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0, transition: { duration: fast } }}
                    exit={{ opacity: 0, x: 14, transition: { duration: fast } }}
                    className="mx-auto w-full max-w-120"
                  >
                    <OtpScreen
                      emailMasked={otpEmail}
                      initialSeconds={otpSeconds}
                      onSubmitCode={async (code) => {
                        if (!verificationToken) throw new Error("verificationToken fehlt.");
                        const res: any = await api.verifyOtp(verificationToken, code);
                        if (res?.access_token) TokenStorage.setAccessToken(res.access_token);
                        if (res?.success === true) {
                          try { await refreshUser(); } catch {}
                          __closeAuthModal?.();
                          return;
                        }
                        throw new Error(res?.error || res?.detail || "Ungültiger oder abgelaufener Code.");
                      }}
                      onResend={async () => {
                        if (!verificationToken) return;
                        const r: any = await api.resendOtp(verificationToken);
                        if (r?.cooldown_seconds) setOtpSeconds(r.cooldown_seconds);
                      }}
                      onBack={() => setView("signin")}
                    />
                  </motion.section>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------- Forms ------------------- */

function SignInForm({ onRequireOTP }: { onRequireOTP?: (email: string) => void }) {
  const { login, refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const canSubmit = emailValid && pw.length > 0 && !loading;

  const onSubmit = async () => {
    setErr(null);
    setLoading(true);
    try {
      const r = await login(email, pw);
      if (r && "require2FA" in r && r.require2FA) {
        onRequireOTP?.(email);
        setLoading(false);
        return;
      }
      if (r.success) {
        await refreshUser();
        __closeAuthModal?.();
        return;
      }
      if ("error" in r) throw new Error(r.error || "Anmeldung fehlgeschlagen.");
      throw new Error("Anmeldung fehlgeschlagen.");
    } catch (e: any) {
      setErr(e?.message || "Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.");
    } finally {
      setLoading(false);
    }
  };

  const emailInvalid = email.length > 0 && !emailValid;

  return (
    <>
      <label className="mb-1 block text-sm font-semibold text-[#0f1111]">E-Mail</label>
      <div className="relative mb-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`w-full h-10 md:h-9 rounded-md text-black text-sm border px-3 transition ${
            email.length === 0 || emailValid ? "border-gray-300" : "border-red-600"
          }`}
          autoComplete="email"
          inputMode="email"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={emailInvalid}
        />
      </div>

      <label className="mb-1 block text-sm font-semibold text-[#0f1111]">Passwort</label>
      <div className="relative mb-2">
        <input
          type={showPw ? "text" : "password"}
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          className="w-full h-10 md:h-9 rounded-md text-black text-sm border-gray-300 border px-3 transition"
          autoComplete="current-password"
        />
        <button
          type="button"
          onClick={() => setShowPw((s) => !s)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 cursor-pointer hover:bg-gray-100"
        >
          {showPw ? (
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px"><path d="m3.302 21.541 18.75-18a.75.75 0 1 0-1.038-1.082l-18.75 18a.75.75 0 1 0 1.038 1.082m5.44-1.774c1.056.328 2.157.491 3.264.483 3.89.066 8.189-2.378 11.373-5.883.83-.92.83-2.314.002-3.232a21.3 21.3 0 0 0-3.189-2.86.75.75 0 0 0-.884 1.21 20 20 0 0 1 2.962 2.657c.31.344.31.872-.003 1.219-2.92 3.212-6.848 5.446-10.254 5.39a9.3 9.3 0 0 1-2.827-.416.75.75 0 0 0-.444 1.432m5.852-14.213a10.3 10.3 0 0 0-2.602-.304C8.134 5.186 3.813 7.623.624 11.13c-.83.92-.83 2.315-.002 3.233q1.245 1.364 2.697 2.49a.75.75 0 1 0 .92-1.184 20 20 0 0 1-2.506-2.314.91.91 0 0 1 .003-1.218C4.66 8.921 8.61 6.694 11.988 6.75a9 9 0 0 1 2.244.26.75.75 0 1 0 .362-1.456M9 12.75a3 3 0 0 1 2.998-3H12a.75.75 0 0 0 0-1.5h-.002a4.5 4.5 0 0 0-4.498 4.5.75.75 0 0 0 1.5 0m6 0a3 3 0 0 1-3 3 .75.75 0 0 0 0 1.5h.001a4.5 4.5 0 0 0 4.499-4.501.75.75 0 0 0-1.5 0z"></path></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px"><path d="M12.013 4.501c-3.88-.065-8.202 2.372-11.39 5.88a2.414 2.414 0 0 0-.001 3.232c3.183 3.506 7.481 5.95 11.39 5.885 3.885.066 8.183-2.378 11.367-5.883.83-.92.83-2.314.002-3.232-3.194-3.512-7.515-5.947-11.394-5.882zm0 1.5c3.378-.057 7.328 2.17 10.256 5.389.31.344.31.872-.002 1.219-2.92 3.213-6.848 5.446-10.254 5.39-3.432.056-7.36-2.178-10.279-5.392a.91.91 0 0 1 .002-1.22c2.922-3.216 6.872-5.443 10.251-5.386zM15 12a3 3 0 1 1-6 .004 3 3 0 0 1 6-.007zm1.5 0v-.003a4.5 4.5 0 1 0-9-.002 4.5 4.5 0 0 0 9 .005"></path></svg>
          )}
        </button>
      </div>

      {err && (
        <p role="alert" className="mb-3 text-[13px] text-red-600">
          {err}
        </p>
      )}

      <div className="mb-5">
        <Link href="/recovery" className="text-[13px] text-[#007185] hover:underline">
          Passwort vergessen?
        </Link>
      </div>

      <button
        className={`w-full h-10 inline-flex items-center justify-center rounded-full text-sm border cursor-pointer border-[#164e8c] bg-[#2965a6] text-white font-medium transition-colors ${
          canSubmit ? "hover:bg-[#164e8c]" : "opacity-60 disabled:cursor-not-allowed"
        }`}
        disabled={!canSubmit || loading}
        onClick={onSubmit}
      >
        {loading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white mr-2" />
            Wird angemeldet…
          </>
        ) : (
          "Anmelden"
        )}
      </button>
    </>
  );
}

/* ------------------- SignUpForm ------------------- */
function SignUpForm() {
  const router = useRouter();
  const { register } = useAuth();
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [phone, setPhone] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const pwChecks = useMemo(
    () => ({ len: pw.length >= 8, special: /[^A-Za-z0-9]/.test(pw) }),
    [pw]
  );
  const pwMatch = pw.length > 0 && pw === pw2;
  const phoneValid = phone ? isValidPhoneNumber(phone) : false;

  const canSubmit =
    first.trim().length > 0 &&
    last.trim().length > 0 &&
    emailValid &&
    pwChecks.len &&
    pwChecks.special &&
    pwMatch &&
    phoneValid &&
    !loading;

  const onSubmit = async () => {
    setErr(null);
    if (!canSubmit) {
      if (pw.length > 0 && pw2.length > 0 && !pwMatch) {
        setErr("Die eingegebenen Passwörter stimmen nicht überein.");
        return;
      }
      setErr("Bitte füllen Sie alle Felder korrekt aus.");
      return;
    }
    setLoading(true);
    try {
      const r = await register({
        email,
        phone_number: phone,
        password: pw,
        confirm_password: pw2,
        first_name: first,
        last_name: last,
      });

      if (!r.success) {
        if ("error" in r) throw new Error(r.error || "Registrierung fehlgeschlagen.");
        throw new Error("Registrierung fehlgeschlagen.");
      }

      __closeAuthModal?.();
      router.push("/verify");
    } catch (e: any) {
      setErr(e?.message || "Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.");
    } finally {
      setLoading(false);
    }
  };

  const emailInvalid = email.length > 0 && !emailValid;
  const phoneInvalid = !!phone && !phoneValid;
  const pwMismatchError = pw2.length > 0 && pw.length > 0 && !pwMatch;

  return (
    <>
      <label className="mb-1 block text-sm font-semibold text-[#0f1111]">Vor- und Nachname</label>
      <div className="flex gap-3 mb-3">
        <input
          value={first}
          onChange={(e) => setFirst(e.target.value)}
          className="w-full h-10 md:h-9 rounded-md text-black text-sm border-gray-300 border px-3 transition"
        />
        <input
          value={last}
          onChange={(e) => setLast(e.target.value)}
          className="w-full h-10 md:h-9 rounded-md text-black text-sm border-gray-300 border px-3 transition"
        />
      </div>

      <label className="mb-1 block text-sm font-semibold text-[#0f1111]">E-Mail</label>
      <div className="relative mb-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`w-full h-10 md:h-9 rounded-md text-black text-sm border-gray-300 border px-3 transition ${
            email.length === 0 || emailValid ? "border-gray-300" : "border-red-600"
          }`}
          autoComplete="email"
        />
      </div>

      <label className="mb-1 block text-sm font-semibold text-[#0f1111]">Telefon</label>
      <div
        className={`relative w-full h-10 rounded-md border bg-white px-3 py-1 ${
          !phone || phoneValid ? "border-gray-300" : "border-red-600"
        } mb-3`}
      >
        <PhoneInput
          defaultCountry="AT"
          value={phone}
          onChange={(v) => setPhone(v || "")}
          placeholder="z.B. +43 xxx xxx xxxx"
          className="w-full"
          inputComponent={PlainInput}
          flags={flags}
          smartCaret={false}
          international
          countryCallingCodeEditable={false}
        />
      </div>

      <label className="mb-1 block text-sm font-semibold text-[#0f1111]">Passwort</label>
      <input
        type="password"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        className="w-full h-10 md:h-9 rounded-md text-black text-sm border-gray-300 border px-3 transition"
        autoComplete="new-password"
      />
      <div className="mt-2 mb-3 text-[13px] text-gray-700 flex items-start gap-2">
        <p>Das Passwort muss mindestens <strong>8 Zeichen</strong> lang sein und ein Sonderzeichen enthalten.</p>
      </div>

      <label className="mb-1 block text-sm font-semibold text-[#0f1111]">Passwort wiederholen</label>
      <input
        type="password"
        value={pw2}
        onChange={(e) => setPw2(e.target.value)}
        className={`w-full h-10 md:h-9 rounded-md text-black text-sm border border-gray-300 px-3 transition ${
          pw.length === 0 || pw2.length === 0 || pwMatch ? "" : "border-red-600"
        }`}
        autoComplete="new-password"
      />

      {pwMismatchError && (
        <p className="mt-2 text-[13px] text-red-600">
          Die eingegebenen Passwörter stimmen nicht überein.
        </p>
      )}

      {(emailInvalid || phoneInvalid) && !pwMismatchError && (
        <p className="mt-2 text-[13px] text-red-600">
          Bitte überprüfen Sie die E-Mail-Adresse und Telefonnummer.
        </p>
      )}

      <button
        className={`w-full mt-4 h-10 inline-flex items-center justify-center rounded-full text-sm border cursor-pointer border-[#164e8c] bg-[#2965a6] text-white font-medium transition-colors ${
          canSubmit ? "hover:bg-[#164e8c]" : "opacity-60 disabled:cursor-not-allowed"
        }`}
        disabled={!canSubmit || loading}
        onClick={onSubmit}
      >
        {loading ? "Wird erstellt…" : "Enact-Konto erstellen"}
      </button>
    </>
  );
}