"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type Transition,
} from "framer-motion";
import { Search, MapPin, Check, Video, Building2, Mic, PhoneOff, Scale, ChevronDown } from "lucide-react";

/* ── Stiluri dark partajate (referință Wallester) ─────────────────────────────
   Corp întunecat OPAC (fără wash verde) + bordură verde subtilă. Fără shadow. */
const RADIAL =
  "radial-gradient(40% 70% at bottom right, #00ff2f 0, rgba(255, 255, 255, 0.14) 100%)";
// Bordură verde subtilă (gradient doar pe margine, nu pe corp)
const CARD_BORDER =
  "linear-gradient(140deg, rgba(0,230,42,0.40) 0%, rgba(255,255,255,0.08) 55%, rgba(0,230,42,0.14) 100%)";
const BASE: React.CSSProperties = {
  borderRadius: 24,
  background: "#151516", // opac → fără strat verde transparent peste conținut
  transform: "translateZ(0)",
};

function ease(reduce: boolean, delay = 0): Transition {
  return reduce
    ? { duration: 0.2, delay }
    : { duration: 0.5, delay, ease: [0.21, 0.47, 0.32, 0.98] };
}

/** Card cu bază întunecată și bordură verde radială (glow). */
function GlowCard({
  children,
  className = "",
  radius = 24,
}: {
  children: React.ReactNode;
  className?: string;
  radius?: number;
}) {
  return (
    <div className="h-full" style={{ borderRadius: radius, padding: 1, backgroundImage: CARD_BORDER }}>
      <div
        style={{ ...BASE, borderRadius: radius }}
        className={`h-full ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

/* ── Conector cu linie întreruptă + săgeată (orizontal desktop / vertical mobil) ── */
function Connector({ active, reduce }: { active: boolean; reduce: boolean }) {
  // Reveal prin opacity (NU pathLength — pathLength suprascrie strokeDasharray
  // și ar reda linia continuă). Linie curbată + dash static = aspect de
  // conector Figma între frame-uri.
  const id = useId();
  const show = { opacity: reduce || active ? 1 : 0 };
  const t = { duration: reduce ? 0.2 : 0.55, ease: "easeInOut" as const };

  return (
    <div className="flex items-center justify-center py-1 lg:py-0">
      {/* vertical (mobil): bottom-center → top-center, curbat */}
      <svg className="lg:hidden" width="28" height="52" viewBox="0 0 28 52" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}v`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00e62a" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#00e62a" stopOpacity="0.8" />
          </linearGradient>
        </defs>
        <motion.path d="M14 3 C 6 17, 22 31, 14 42" stroke={`url(#${id}v)`} strokeWidth="1.25" strokeDasharray="5 6" strokeLinecap="round" fill="none" initial={{ opacity: 0 }} animate={show} transition={t} />
        <motion.path d="M10 39 L14 43 L18 39" stroke="#00e62a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" initial={{ opacity: 0 }} animate={show} transition={{ ...t, delay: reduce ? 0 : 0.25 }} />
      </svg>
      {/* orizontal (desktop): center → center, curbat */}
      <svg className="hidden lg:block" width="56" height="28" viewBox="0 0 56 28" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#00e62a" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#00e62a" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <motion.path d="M3 14 C 18 4, 38 24, 49 14" stroke={`url(#${id}h)`} strokeWidth="1.25" strokeDasharray="5 6" strokeLinecap="round" fill="none" initial={{ opacity: 0 }} animate={show} transition={t} />
        <motion.path d="M45 10 L49 14 L45 18" stroke="#00e62a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" initial={{ opacity: 0 }} animate={show} transition={{ ...t, delay: reduce ? 0 : 0.25 }} />
      </svg>
    </div>
  );
}

/* ── Card de avocat: structură ca în caruselul homepage, adaptată dark ──────── */
function DarkStars({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div className="flex items-center gap-1">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="14" height="14" fill="#ffb700" aria-hidden="true">
        <path d="M23.555 8.729a1.505 1.505 0 0 0-1.406-.98h-6.087a.5.5 0 0 1-.472-.334l-2.185-6.193a1.5 1.5 0 0 0-2.81 0l-.005.016-2.18 6.177a.5.5 0 0 1-.471.334H1.85A1.5 1.5 0 0 0 .887 10.4l5.184 4.3a.5.5 0 0 1 .155.543l-2.178 6.531a1.5 1.5 0 0 0 2.31 1.684l5.346-3.92a.5.5 0 0 1 .591 0l5.344 3.919a1.5 1.5 0 0 0 2.312-1.683l-2.178-6.535a.5.5 0 0 1 .155-.543l5.194-4.306a1.5 1.5 0 0 0 .433-1.661" />
      </svg>
      <span className="text-xs font-semibold text-white">{rating.toFixed(1)}</span>
      <span className="text-xs text-zinc-400">({reviews})</span>
    </div>
  );
}

const LAWYER = {
  name: "Dr. Anna Berger",
  specialization: "Familienrecht",
  address: "Stephansplatz 4, 1010 Wien",
  rating: 4.8,
  reviews: 124,
  price: "180",
  image:
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
};

function LawyerProfile({ reduce, pressed }: { reduce: boolean; pressed: boolean }) {
  return (
    <div className="mx-auto w-full max-w-[230px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
      {/* Avatar circular, centrat — fața complet vizibilă */}
      <div className="flex flex-col items-center px-3.5 pt-4">
        <div className="relative">
          <div className="relative h-20 w-20 overflow-hidden rounded-full ring-1 ring-white/15 bg-white/5">
            <Image src={LAWYER.image} alt={`Anwalt ${LAWYER.name} – ${LAWYER.specialization}`} fill sizes="80px" className="object-cover object-top" />
          </div>
          <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#151516] bg-[#00e62a]" aria-label="Online" />
        </div>
        <div className="mt-2">
          <DarkStars rating={LAWYER.rating} reviews={LAWYER.reviews} />
        </div>
      </div>
      <div className="px-3.5 pb-3.5 pt-2 text-center">
        <div className="flex items-center justify-center gap-2">
          <h4 className="truncate text-base font-semibold text-white">{LAWYER.name}</h4>
          <svg xmlns="http://www.w3.org/2000/svg" fill="#3b9dff" width="16" height="16" viewBox="0 0 84 84" aria-label="Verifiziert" role="img" className="shrink-0">
            <path d="m50.4.47c1.79-.97,4.02-.37,5.08,1.36l4.99,8.17,9.57.24c2.03.05,3.67,1.69,3.72,3.72l.24,9.57,8.17,4.99c1.74,1.06,2.34,3.3,1.36,5.08l-4.58,8.4,4.58,8.4c.97,1.79.37,4.02-1.36,5.08l-8.17,4.99-.24,9.57c-.05,2.03-1.69,3.67-3.72,3.72l-9.57.24-4.99,8.17c-1.06,1.74-3.3,2.34-5.08,1.36l-8.4-4.58-8.4,4.58c-1.79.97-4.02.37-5.08-1.36l-4.99-8.17-9.57-.24c-2.03-.05-3.67-1.69-3.72-3.72l-.24-9.57-8.17-4.99c-1.74-1.06-2.34-3.3-1.36-5.08l4.58-8.4L.47,33.6c-.97-1.79-.37-4.02,1.36-5.08l8.17-4.99.24-9.57c.05-2.03,1.69-3.67,3.72-3.72l9.57-.24L28.51,1.83c1.06-1.74,3.3-2.34,5.08-1.36l8.4,4.58L50.4.47Zm9.31,34.92c1.62-1.35,1.84-3.76.49-5.38-1.35-1.62-3.76-1.84-5.38-.49l-.26.21c-6.64,5.54-12.84,11.59-18.52,18.1l-6.62-6.62c-1.49-1.49-3.91-1.49-5.4,0-1.49,1.49-1.49,3.91,0,5.4l9.55,9.55c.76.76,1.8,1.16,2.87,1.11,1.07-.05,2.07-.55,2.76-1.37l.21-.26c6.06-7.27,12.77-13.98,20.04-20.04l.26-.21Z" />
          </svg>
        </div>
        <p className="mt-0.5 text-xs text-zinc-400">{LAWYER.specialization}</p>
        <address className="mt-1 line-clamp-1 text-xs font-medium not-italic text-[#7cb0ff] underline">{LAWYER.address}</address>
        <div className="mt-2 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-300">
            <Video className="h-3.5 w-3.5" /> Videoberatung
          </span>
          <span className="text-base font-bold text-white">{LAWYER.price} €</span>
        </div>
        <motion.button
          type="button"
          tabIndex={-1}
          animate={pressed && !reduce ? { scale: [1, 0.96, 1] } : { scale: 1 }}
          transition={{ duration: 0.4 }}
          className="mt-3.5 w-full rounded-full bg-[#00e62a] py-2.5 text-sm font-semibold text-black"
        >
          Termin buchen
        </motion.button>
      </div>
    </div>
  );
}

function OptionCard({ icon: Icon, label, selected }: { icon: typeof Video; label: string; selected: boolean }) {
  return (
    <div
      style={{ borderRadius: 16, padding: 1, backgroundImage: selected ? RADIAL : "none" }}
      className={selected ? "" : "rounded-2xl border border-white/10"}
    >
      <div
        style={{ borderRadius: 16, background: "rgba(26,26,28,0.85)" }}
        className="flex items-center gap-3 p-3.5"
      >
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${selected ? "bg-[#00e62a]/15 text-[#00e62a]" : "bg-white/5 text-zinc-300"}`}>
          <Icon className="h-5 w-5" />
        </span>
        <span className="flex-1 text-sm font-medium text-white">{label}</span>
        <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${selected ? "border-[#00e62a] bg-[#00e62a]" : "border-white/25"}`}>
          {selected && <Check className="h-3 w-3 text-black" />}
        </span>
      </div>
    </div>
  );
}

/* ── Orchestratorul secvenței ─────────────────────────────────────────────────
   step: 0 focus loc · 1 typing Wien · 2 loc dropdown · 3 loc selected
         4 cat dropdown · 5 cat selected (Arbeitsrecht) · 6 line1 · 7 profile
         8 booking · 9 radios · 10 online · 11 line2 · 12 video */
function Journey({ reduce }: { reduce: boolean }) {
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState("");
  const [started, setStarted] = useState(false);
  const cancelled = useRef(false);

  useEffect(() => {
    if (reduce || !started) return;
    cancelled.current = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) =>
      timers.push(setTimeout(() => !cancelled.current && fn(), ms));

    const run = () => {
      setStep(0);
      setTyped("");
      let t = 700;
      at(t, () => setStep(1)); // begin typing Wien
      "Wien".split("").forEach((_, i) =>
        at(t + 340 * (i + 1), () => setTyped("Wien".slice(0, i + 1)))
      );
      t += 340 * 4 + 350;
      at(t, () => setStep(2)); // location dropdown
      t += 1200; at(t, () => setStep(3)); // location selected
      t += 900; at(t, () => setStep(4)); // category dropdown
      t += 1300; at(t, () => setStep(5)); // category selected (Arbeitsrecht)
      t += 850; at(t, () => setStep(6)); // line1
      t += 750; at(t, () => setStep(7)); // profile
      t += 1700; at(t, () => setStep(8)); // booking pressed
      t += 750; at(t, () => setStep(9)); // radios
      t += 1600; at(t, () => setStep(10)); // online selected
      t += 900; at(t, () => setStep(11)); // line2
      t += 750; at(t, () => setStep(12)); // video
      t += 4800; at(t, run); // hold + loop
    };
    run();

    return () => {
      cancelled.current = true;
      timers.forEach(clearTimeout);
    };
  }, [started, reduce]);

  // flags (reduce → stare finală coerentă)
  const r = reduce;
  const typedVal = r ? "Wien" : typed;
  const focused = !r && step <= 1;
  const showDropdown = !r && step === 2;
  const selected = r || step >= 3;
  const showCatDropdown = !r && step === 4;
  const catSelected = r || step >= 5;
  const line1 = r || step >= 6;
  const showProfile = r || (step >= 7 && step < 9);
  const bookingPressed = !r && step === 8;
  const showRadios = !r && step >= 9;
  const onlineSelected = !r && step >= 10;
  const line2 = r || step >= 11;
  const showVideo = r || step >= 12;

  return (
    <motion.div
      onViewportEnter={() => setStarted(true)}
      viewport={{ once: true, margin: "-100px" }}
      className="grid items-stretch gap-5 lg:grid-cols-[1fr_56px_1fr_56px_1fr] lg:gap-0"
    >
      {/* ── CARD 1 — Suche ── */}
      <GlowCard className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#00e62a]">Suchen</p>
        <div className="mt-3 flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-3">
          <MapPin className="h-4 w-4 shrink-0 text-[#00e62a]" />
          <span className="flex-1 text-sm text-white">
            {typedVal}
            {focused && <span className="ml-0.5 inline-block h-4 w-px translate-y-0.5 animate-pulse bg-[#00e62a] align-middle" />}
            {typedVal === "" && !focused && <span className="text-zinc-500">Standort …</span>}
          </span>
          {selected ? (
            <Check className="h-4 w-4 text-[#00e62a]" />
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#00e62a] text-black">
              <Search className="h-3.5 w-3.5" />
            </span>
          )}
        </div>

        <AnimatePresence>
          {showDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={ease(reduce)}
              className="mt-2"
              style={{ borderRadius: 14, padding: 1, backgroundImage: RADIAL }}
            >
              <div style={{ borderRadius: 14, background: "rgba(26,26,28,0.92)" }} className="p-1.5">
                <div className="flex items-center gap-2.5 rounded-xl bg-[#00e62a]/10 px-3 py-2.5">
                  <MapPin className="h-4 w-4 text-[#00e62a]" />
                  <span className="text-sm text-white">Wien, Österreich</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Câmp 2 — Rechtsgebiet (categorie) */}
        <div className="mt-3 flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-3">
          <Scale className="h-4 w-4 shrink-0 text-[#00e62a]" />
          <span className="flex-1 text-sm text-white">
            {catSelected ? "Arbeitsrecht" : <span className="text-zinc-500">Rechtsgebiet …</span>}
          </span>
          {catSelected ? (
            <Check className="h-4 w-4 text-[#00e62a]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-zinc-500" />
          )}
        </div>

        <AnimatePresence>
          {showCatDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={ease(reduce)}
              className="mt-2"
              style={{ borderRadius: 14, padding: 1, backgroundImage: RADIAL }}
            >
              <div style={{ borderRadius: 14, background: "rgba(26,26,28,0.92)" }} className="space-y-1 p-1.5">
                <div className="flex items-center gap-2.5 rounded-xl bg-[#00e62a]/10 px-3 py-2.5">
                  <Scale className="h-4 w-4 text-[#00e62a]" />
                  <span className="text-sm text-white">Arbeitsrecht</span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 opacity-50">
                  <Scale className="h-4 w-4 text-zinc-400" />
                  <span className="text-sm text-zinc-400">Familienrecht</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {(selected || catSelected) && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 inline-flex items-center gap-1.5 text-xs text-zinc-400">
            <Check className="h-3.5 w-3.5 text-[#00e62a]" />
            {catSelected ? "Wien · Arbeitsrecht" : "Wien, Österreich ausgewählt"}
          </motion.p>
        )}
      </GlowCard>

      <Connector active={line1} reduce={reduce} />

      {/* ── CARD 2 — Profil + Buchung ── */}
      <GlowCard className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#00e62a]">Vergleichen &amp; buchen</p>
        <div className="mt-3 h-[336px] overflow-hidden">
          <AnimatePresence mode="wait">
            {showRadios ? (
              <motion.div key="radios" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={ease(reduce)}>
                <p className="mb-3 text-sm font-medium text-white">Beratungsart wählen</p>
                <div className="space-y-3">
                  <OptionCard icon={Video} label="Online-Video" selected={onlineSelected} />
                  <OptionCard icon={Building2} label="In der Kanzlei" selected={false} />
                </div>
              </motion.div>
            ) : showProfile ? (
              <motion.div key="profile" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={ease(reduce)}>
                <LawyerProfile reduce={reduce} pressed={bookingPressed} />
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} className="flex h-full items-center justify-center text-sm text-zinc-600">
                Profile werden geladen …
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </GlowCard>

      <Connector active={line2} reduce={reduce} />

      {/* ── CARD 3 — Videoberatung ── */}
      <GlowCard className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#00e62a]">Beratung</p>
        <div className="mt-3 h-[336px] overflow-hidden">
          <AnimatePresence>
            {showVideo ? (
              <motion.div key="video" initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={ease(reduce)}>
                {/* Video area */}
                <div className="relative overflow-hidden rounded-2xl border border-white/10" style={{ backgroundImage: RADIAL }}>
                  <div className="relative aspect-4/3 w-full" style={{ background: "rgba(20,20,22,0.92)" }}>
                    {/* main participant */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5 text-2xl font-semibold text-white/80">AB</div>
                    </div>
                    {/* status */}
                    <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#00e62a]" /> Sichere Verbindung
                    </div>
                    {/* self tile */}
                    <div className="absolute bottom-3 right-3 h-16 w-12 overflow-hidden rounded-lg border border-white/15 bg-white/5">
                      <div className="flex h-full items-center justify-center text-[10px] text-white/50">Sie</div>
                    </div>
                  </div>
                </div>
                {/* controls */}
                <div className="mt-3 flex items-center justify-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-zinc-300"><Mic className="h-4 w-4" /></span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-zinc-300"><Video className="h-4 w-4" /></span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-error text-white"><PhoneOff className="h-4 w-4" /></span>
                </div>
                <p className="mt-2 text-center text-xs text-zinc-500">Online-Beratung läuft</p>
              </motion.div>
            ) : (
              <motion.div key="waiting" initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} className="flex h-full items-center justify-center text-sm text-zinc-600">
                Warten auf Beratung …
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </GlowCard>
    </motion.div>
  );
}

export default function ProcessFlow() {
  const reduce = useReducedMotion() ?? false;

  return (
    <div className="mt-12 md:mt-16">
      <Journey reduce={reduce} />
    </div>
  );
}
