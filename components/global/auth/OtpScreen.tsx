// OtpBookingForm.tsx
"use client";

import * as React from "react";

type Props = {
  emailMasked?: string;               // ex: "stefanandrei***@icloud.com" (doar pentru text)
  length?: number;                    // nr. de cifre, default 6
  initialSeconds?: number;            // countdown pt. „Solicită cod nou"
  onSubmitCode?: (code: string) => void | Promise<void>;
  onResend?: () => void | Promise<void>;
  onBack?: () => void;
};

const onlyDigits = (s: string) => s.replace(/[^\p{Nd}0-9]/gu, "");

export default function OtpBookingForm({
  emailMasked,
  length = 6,
  initialSeconds = 60,
  onSubmitCode,
  onResend,
  onBack,
}: Props) {
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const inputsRef = React.useRef<Array<HTMLInputElement | null>>([]);
  const [vals, setVals] = React.useState<string[]>(() =>
    Array.from({ length }, () => "")
  );
  const [seconds, setSeconds] = React.useState(initialSeconds);
  const codeComplete = vals.every((v) => v.length === 1);
  const code = React.useMemo(() => vals.join(""), [vals]);

  React.useEffect(() => {
    const w = window as any;
    if (!("OTPCredential" in w) || !("credentials" in navigator)) return;

    const ac = new AbortController();
    (async () => {
      try {
        const cred: any = await (navigator as any).credentials.get({
          otp: { transport: ["sms"] },
          signal: ac.signal,
        });
        if (cred?.code) {
          const digits = onlyDigits(cred.code).slice(0, length).split("");
          setVals((prev) => {
            const next = prev.slice();
            for (let i = 0; i < length; i++) next[i] = digits[i] ?? "";
            return next;
          });
          setTimeout(() => {
            formRef.current?.requestSubmit();
          }, 0);
        }
      } catch {
        // ignoră
      }
    })();

    return () => ac.abort();
  }, [length]);

  // ——— Countdown ———
  React.useEffect(() => {
    if (seconds <= 0) return;
    const id = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [seconds]);

  // ——— Focus pe primul input ———
  React.useEffect(() => {
    const id = setTimeout(() => inputsRef.current[0]?.focus(), 0);
    return () => clearTimeout(id);
  }, []);

  // ——— Handlers OTP ———
  const handleChange = (i: number, raw: string) => {
    const d = onlyDigits(raw).slice(0, 1);
    setVals((prev) => {
      const next = prev.slice();
      next[i] = d;
      return next;
    });
    if (d && i < length - 1) inputsRef.current[i + 1]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, i: number) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      setVals((prev) => {
        const next = prev.slice();
        if (next[i]) {
          next[i] = "";
        } else if (i > 0) {
          inputsRef.current[i - 1]?.focus();
          next[i - 1] = "";
        }
        return next;
      });
    }
    if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      inputsRef.current[i - 1]?.focus();
    }
    if (e.key === "ArrowRight" && i < length - 1) {
      e.preventDefault();
      inputsRef.current[i + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const digits = onlyDigits(e.clipboardData.getData("text"))
      .slice(0, length)
      .split("");
    if (!digits.length) return;
    setVals((prev) => {
      const next = prev.slice();
      for (let j = 0; j < length; j++) next[j] = digits[j] ?? "";
      return next;
    });
  };

  // ——— Submit ———
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!codeComplete) return;
    try {
      await onSubmitCode?.(code);
    } catch {
      // behandle Fehler auf höherer Ebene
    }
  };

  return (
    <section className="w-full">
      <div className="mx-auto w-full max-w-100">
        <form
          ref={formRef}
          noValidate
          onSubmit={onSubmit}
          className="mt-6"
        >
          <fieldset className="border-0 p-0 m-0">
            <legend className="sr-only">Bestätigungscode</legend>

            {/* Grid OTP */}
            <div className="inline-flex gap-3 select-none">
              {vals.map((v, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputsRef.current[i] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  enterKeyHint={i === length - 1 ? "done" : "next"}
                  name={`code_${i}`}
                  aria-label={`Zeichen ${i + 1} von ${length} des Bestätigungscodes eingeben`}
                  maxLength={1}
                  value={v}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, i)}
                  onPaste={handlePaste}
                  className={["h-14 w-14 text-center text-base font-semibold tracking-wider","rounded-sm border border-input-border bg-white text-fg","focus:border-[#006CE4] focus:border-2 focus:outline-none",
                  ].join(" ")}/>))}
            </div>
            <input type="hidden" name="code" value={code} />

            <div className="mt-4">
              <button
                type="submit"
                disabled={!codeComplete}
                className={["w-full h-12 rounded-sm text-[15px] font-semibold transition-colors",
                  codeComplete
                    ? "bg-[#006CE4] text-white hover:bg-[#0057b8] active:bg-[#004a9a]"
                    : "bg-border-light text-[#9b9b9b] cursor-not-allowed",
                ].join(" ")}>
                Konto bestätigen
              </button>
            </div>
          </fieldset>

          {/* Acțiuni secundare */}
          <div className="mt-3">
            <button
              type="button"
              onClick={() => seconds === 0 && onResend?.()}
              disabled={seconds > 0}
              className={["w-full h-9 rounded-sm text-sm font-medium transition-colors",
                seconds === 0
                  ? "text-[#006CE4] hover:bg-[#ebeef2]"
                  : "text-[#9b9b9b] cursor-not-allowed",
              ].join(" ")}>
              {seconds > 0
                ? `Neuen Code in ${seconds} Sekunden anfordern`
                : "Neuen Code anfordern"}
            </button>
          </div>

          <div className="mt-3">
            <button
              type="button"
              onClick={onBack}
              className="w-full h-12 rounded-lg text-sm font-medium text-[#006CE4] hover:underline">
              Zurück zur Anmeldung
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}