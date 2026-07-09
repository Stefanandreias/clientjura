// app/(site)/rechtsanwaelte/components/contact/ContactLawyerButton.tsx
// UI-only "Nachricht senden" entry point for the public lawyer profile.
// Manages local UI state only (dialog open/close + form/success view). No
// backend call, no API helper, no data leaves the component.
//
// Built on the project's shadcn/ui Dialog (Radix): focus trap, Escape-to-close,
// scroll lock and aria-modal come for free. Two trigger styles via `variant`.

"use client";

import { useState } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { ContactLawyerForm } from "./ContactLawyerForm";

type Variant = "default" | "mobileCircle" | "detailRow";
type View = "form" | "success";

function MailIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function SuccessView({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-col items-center px-2 py-6 text-center">
      <span className="relative inline-flex h-20 w-20 items-center justify-center">
        <svg viewBox="0 0 52 52" className="h-20 w-20">
          <circle
            className="cl-check-circle"
            cx="26"
            cy="26"
            r="24"
            fill="none"
            stroke="#16a34a"
            strokeWidth="2"
          />
          <path
            className="cl-check-mark"
            d="M15 27l7.5 7.5L37 20"
            fill="none"
            stroke="#16a34a"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {/* Scoped, self-contained draw animation — no global CSS, no new files. */}
        <style>{`
          .cl-check-circle {
            stroke-dasharray: 151;
            stroke-dashoffset: 151;
            animation: clDrawCircle 0.5s ease-out forwards;
          }
          .cl-check-mark {
            stroke-dasharray: 40;
            stroke-dashoffset: 40;
            animation: clDrawMark 0.35s ease-out 0.35s forwards;
          }
          @keyframes clDrawCircle { to { stroke-dashoffset: 0; } }
          @keyframes clDrawMark { to { stroke-dashoffset: 0; } }
          @media (prefers-reduced-motion: reduce) {
            .cl-check-circle, .cl-check-mark { animation: none; stroke-dashoffset: 0; }
          }
        `}</style>
      </span>

      <h3 className="mt-5 text-xl font-bold text-text-primary">Nachricht gesendet</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
        Ihre Nachricht wurde übermittelt. Der Anwalt kann Sie direkt kontaktieren.
      </p>

      <button
        type="button"
        onClick={onClose}
        className="mt-6 h-11 w-full max-w-xs rounded border border-border-search bg-btn-search font-semibold text-txt-btn shadow-md transition-colors hover:bg-btn-search-border focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        Schließen
      </button>
    </div>
  );
}

export function ContactLawyerButton({ variant = "default" }: { variant?: Variant }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("form");

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setView("form"); // reset local UI state whenever the dialog closes
  };

  const trigger =
    variant === "mobileCircle" ? (
      <button
        type="button"
        aria-label="Nachricht senden"
        className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-white/60 text-gray-700 shadow-sm backdrop-blur-sm transition-colors hover:bg-white/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        <MailIcon className="h-5 w-5" />
      </button>
    ) : variant === "detailRow" ? (
      // Plain contact action matching the Telefon row exactly: icon + text,
      // no button chrome. Icon inherits text-text-primary via currentColor.
      <button
        type="button"
        className="flex w-fit items-center gap-3 text-text-primary"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <g fill="currentColor" fillRule="evenodd">
            <g transform="translate(1, 1)">
              <path d="M15.6589,1 C18.9889,1 21.4999,3.717 21.4999,7.32 L21.4999,14.188 C21.4999,16.032 20.8479,17.698 19.6629,18.88 C18.5999,19.939 17.2209,20.5 15.6749,20.5 L5.8219,20.5 C4.2789,20.5 2.9009,19.94 1.8369,18.88 C0.6519,17.698 -0.0001,16.032 -0.0001,14.188 L-0.0001,7.32 C-0.0001,3.717 2.5109,1 5.8409,1 L15.6589,1 Z M15.6589,2.5 L5.8409,2.5 C3.3259,2.5 1.4999,4.527 1.4999,7.32 L1.4999,14.188 C1.4999,15.631 1.9959,16.92 2.8959,17.817 C3.6719,18.592 4.6849,19 5.8249,19 L15.6589,19 C15.6609,18.998 15.6689,19 15.6749,19 C16.8159,19 17.8279,18.592 18.6039,17.817 C19.5049,16.92 19.9999,15.631 19.9999,14.188 L19.9999,7.32 C19.9999,4.527 18.1739,2.5 15.6589,2.5 Z M17.2349,7.1288 C17.4959,7.4498 17.4469,7.9218 17.1259,8.1838 L12.6819,11.7958 C12.1199,12.2418 11.4479,12.4648 10.7769,12.4648 C10.1079,12.4648 9.4409,12.2438 8.8829,11.8018 L4.3979,8.1858 C4.0749,7.9258 4.0249,7.4528 4.2839,7.1308 C4.5449,6.8098 5.0169,6.7588 5.3389,7.0178 L9.8199,10.6298 C10.3829,11.0758 11.1759,11.0758 11.7429,10.6258 L16.1789,7.0198 C16.5009,6.7568 16.9729,6.8068 17.2349,7.1288 Z" />
            </g>
          </g>
        </svg>
        <span className="font-medium hover:underline underline-offset-4 decoration-gray-300">
          Nachricht senden
        </span>
      </button>
    ) : (
      <button
        type="button"
        className="flex h-10 w-full items-center justify-center gap-2 rounded-sm border border-[#cfe3fb] bg-[#eaf3fe] text-sm font-semibold text-focus transition-colors hover:border-[#b5d4f8] hover:bg-[#dceafd] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        <MailIcon className="h-4.5 w-4.5" />
        Nachricht senden
      </button>
    );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      {/* Full-screen on mobile (covers the site header via z-[1000] + 100dvh);
          centered card on desktop. Internal layout: sticky header + scroll body. */}
      <DialogContent
        showCloseButton={false}
        className="z-1000 flex flex-col gap-0 overflow-hidden border-0 bg-white p-0 shadow-2xl top-0 left-0 h-dvh w-screen max-w-none translate-x-0 translate-y-0 rounded-none sm:top-[50%] sm:left-[50%] sm:h-auto sm:max-h-[90vh] sm:w-full sm:max-w-150 sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-2xl sm:border sm:border-border"
      >
        {/* Header — no heavy divider; clean spacing only */}
        <div className="flex shrink-0 items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <DialogTitle className="text-lg font-semibold text-text-primary">
              Nachricht an Anwalt senden
            </DialogTitle>
            <DialogDescription className="sr-only">
              Kontaktformular zum Senden einer Nachricht an den Anwalt.
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Schließen"
            className="-mr-1.5 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded text-text-secondary transition-colors hover:bg-gray-100 hover:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <CloseIcon />
          </DialogClose>
        </div>

        {/* Scrollable content with safe-area-aware bottom padding */}
        <div className="flex-1 overflow-y-auto px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
          {view === "form" ? (
            <ContactLawyerForm onSubmitted={() => setView("success")} />
          ) : (
            <SuccessView onClose={() => handleOpenChange(false)} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
