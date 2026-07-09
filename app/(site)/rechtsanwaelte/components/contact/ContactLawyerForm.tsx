// app/(site)/rechtsanwaelte/components/contact/ContactLawyerForm.tsx
// UI-only contact form for the public lawyer profile. No backend call, no API
// helper. On submit it prevents default and asks the parent to switch to the
// success view.
//
// Phone field reuses the exact pattern from the auth/register signup step
// (components/global/AuthMobile.tsx): react-phone-number-input with a borderless
// PlainInput inside a bordered wrapper, bundled flags, defaultCountry="AT" and
// isValidPhoneNumber validation. The package CSS is already imported globally in
// app/layout.tsx, so nothing extra is needed here.
//
// Future backend fields (names already aligned): name, email, phone, subject,
// message, privacy_accepted, website (honeypot).

"use client";

import { forwardRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { isValidPhoneNumber } from "react-phone-number-input";
import flags from "react-phone-number-input/flags";

// Lazy-load to keep it out of the SSR/client critical path, same as auth.
const PhoneInput = dynamic(() => import("react-phone-number-input"), { ssr: false });

// Borderless inner input — the wrapper provides the border/focus ring. 16px on
// mobile (prevents iOS Safari zoom), 14px on desktop.
const PhonePlainInput = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function PhonePlainInput(props, ref) {
  return (
    <input
      ref={ref}
      {...props}
      className={
        "w-full border-0 bg-transparent p-0 text-base text-text-primary outline-none shadow-none placeholder:text-placeholder focus:border-0 focus:outline-none focus:ring-0 sm:text-sm " +
        (props.className || "")
      }
    />
  );
});

// 36px height, input-border, 4px radius, 16px/14px text, #006ce4 1.5px focus.
const inputClass =
  "h-9 w-full rounded border border-input-border bg-white px-3 text-base text-text-primary placeholder:text-placeholder transition-colors focus:border-[1.5px] focus:border-focus focus:outline-none sm:text-sm";
const labelClass = "mb-1.5 block text-sm font-medium text-text-primary";

export function ContactLawyerForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [phone, setPhone] = useState<string>("");
  const [website, setWebsite] = useState(""); // honeypot

  // Optional field: empty is fine; if filled, must be a valid number (same rule
  // as auth/register signup).
  const phoneValid = phone ? isValidPhoneNumber(phone) : false;
  const phoneInvalid = !!phone && !phoneValid;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (phoneInvalid) return; // mirror auth validation; block on bad phone
    // UI-only: intentionally no backend call. Future integration reads values here.
    onSubmitted();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Single column: Name → E-Mail → Telefon */}
      <div>
        <label htmlFor="cl-name" className={labelClass}>
          Name
        </label>
        <input
          id="cl-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="cl-email" className={labelClass}>
          E-Mail-Adresse
        </label>
        <input
          id="cl-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="cl-phone" className={labelClass}>
          Telefonnummer <span className="font-normal text-placeholder">(optional)</span>
        </label>
        <div
          className={`flex h-9 w-full items-center rounded border bg-white px-3 transition-colors focus-within:border-[1.5px] focus-within:border-focus ${
            phoneInvalid ? "border-red-500" : "border-input-border"
          }`}
        >
          <PhoneInput
            id="cl-phone"
            defaultCountry="AT"
            international
            countryCallingCodeEditable={false}
            flags={flags}
            smartCaret={false}
            value={phone}
            onChange={(v) => setPhone(v || "")}
            inputComponent={PhonePlainInput}
            placeholder="z.B. +43 660 1234567"
            className="w-full"
          />
        </div>
        {phoneInvalid && (
          <p className="mt-1 text-xs text-red-600">
            Bitte geben Sie eine gültige Telefonnummer ein.
          </p>
        )}
      </div>

      {/* Subtle section separator */}
      <div className="flex items-center gap-3 pt-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-placeholder">
          Betreff und Nachricht
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div>
        <label htmlFor="cl-subject" className={labelClass}>
          Betreff
        </label>
        <input
          id="cl-subject"
          name="subject"
          type="text"
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="cl-message" className={labelClass}>
          Nachricht
        </label>
        <textarea
          id="cl-message"
          name="message"
          required
          rows={6}
          className="min-h-35 w-full resize-y rounded border border-input-border bg-white px-3 py-2.5 text-base text-text-primary placeholder:text-placeholder transition-colors focus:border-[1.5px] focus:border-focus focus:outline-none sm:text-sm"
        />
      </div>

      {/* Honeypot — visually hidden, off-screen, not focusable. */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: "hidden",
          clip: "rect(0 0 0 0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        <label htmlFor="cl-website">Website</label>
        <input
          id="cl-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* Privacy consent — 20×20 checkbox, input-border */}
      <label htmlFor="cl-privacy" className="flex items-start gap-2.5">
        <input
          id="cl-privacy"
          name="privacy_accepted"
          type="checkbox"
          required
          className="mt-0.5 h-5 w-5 shrink-0 rounded border border-input-border accent-focus focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        />
        <span className="text-[12px] leading-snug text-text-secondary sm:text-[13px]">
          Ich akzeptiere die{" "}
          <Link
            href="/help/datenschutz"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-focus hover:underline"
          >
            Datenschutzerklärung
          </Link>
          .
        </span>
      </label>

      {/* Submit (full width) */}
      <button
        type="submit"
        className="h-12 w-full rounded border border-border-search bg-btn-search font-semibold text-txt-btn shadow-md transition-colors hover:bg-btn-search-border focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        Nachricht senden
      </button>
    </form>
  );
}
