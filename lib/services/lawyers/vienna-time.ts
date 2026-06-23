// lib/services/lawyers/vienna-time.ts
// Offset real Europe/Vienna calculat cu Intl (fără dependențe, fără date DST
// hardcodate, independent de fusul orar al browserului).
//
// Backend-ul (Django, USE_TZ=True, TIME_ZONE="Europe/Vienna") primește ISO-8601
// cu offset și îl folosește ca atare — deci offsetul trimis trebuie să fie cel
// real pentru momentul respectiv (+01:00 iarna / +02:00 vara, după regula UE:
// ultima duminică din martie → ultima duminică din octombrie).

const VIENNA_DTF = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Vienna",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/**
 * Offsetul Europe/Vienna (în minute față de UTC) la un instant dat.
 * Ex: vara → 120, iarna → 60.
 */
export function viennaOffsetMinutes(at: Date): number {
  // Ora de perete din Viena pentru instantul dat...
  const parts: Record<string, string> = {};
  for (const p of VIENNA_DTF.formatToParts(at)) {
    if (p.type !== "literal") parts[p.type] = p.value;
  }

  // ...reasamblată ca timestamp UTC ("hour: 24" poate apărea la miezul nopții).
  const wallClockAsUTC = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour) === 24 ? 0 : Number(parts.hour),
    Number(parts.minute),
    Number(parts.second)
  );

  return Math.round((wallClockAsUTC - at.getTime()) / 60_000);
}

/**
 * Offsetul ISO ("+01:00" / "+02:00") pentru o oră de perete din Viena.
 *
 * @param date "YYYY-MM-DD"
 * @param time "HH:MM"
 *
 * Două treceri (fixed-point): prima estimează instantul, a doua corectează
 * în jurul granițelor DST. Orele inexistente/ambigue de la schimbarea orei
 * se rezolvă determinist la un instant valid (fără validare UI aici).
 */
/* ── Display helpers ──────────────────────────────────────────────────────────
 * Programările sunt în ora de business Europe/Vienna — afișarea trebuie să
 * rămână aceeași indiferent de fusul orar al browserului vizitatorului.
 * Locale-ul rămâne configurabil (dashboard: ro-RO, site public: de-AT).
 */

function formatInVienna(
  value: string | Date,
  locale: string,
  opts: Intl.DateTimeFormatOptions
): string {
  const at = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(locale, {
    ...opts,
    timeZone: "Europe/Vienna",
  }).format(at);
}

/** Partea de dată (zi/lună/an etc.) a unui instant, pe ceasul Vienei. */
export function formatViennaDate(
  value: string | Date,
  locale: string,
  opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" }
): string {
  return formatInVienna(value, locale, opts);
}

/** Partea de oră (HH:MM) a unui instant, pe ceasul Vienei. */
export function formatViennaTime(
  value: string | Date,
  locale: string,
  opts: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" }
): string {
  return formatInVienna(value, locale, opts);
}

/** Dată + oră ale unui instant, pe ceasul Vienei. */
export function formatViennaDateTime(
  value: string | Date,
  locale: string,
  opts: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }
): string {
  return formatInVienna(value, locale, opts);
}

/**
 * Formatează o dată de business "YYYY-MM-DD" (fără oră) fără deplasare de zi:
 * `new Date("YYYY-MM-DD")` este miezul nopții UTC, deci formatăm tot în UTC —
 * ziua afișată rămâne exact cea numită, indiferent de fusul vizitatorului.
 */
export function formatPlainDate(
  dateStr: string,
  locale: string,
  opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" }
): string {
  return new Intl.DateTimeFormat(locale, { ...opts, timeZone: "UTC" }).format(
    new Date(`${dateStr}T00:00:00Z`)
  );
}

export function getViennaOffsetISO(date: string, time: string): string {
  // 1) Ora de perete "ancorată" în UTC ca prim instant aproximativ.
  const utcGuess = new Date(`${date}T${time}:00Z`);

  // 2) Offsetul Vienei la acel instant aproximativ.
  const off1 = viennaOffsetMinutes(utcGuess);

  // 3) Instantul real candidat = ora de perete minus offset.
  const corrected = new Date(utcGuess.getTime() - off1 * 60_000);

  // 4) Offsetul recalculat la instantul corectat (stabil în afara granițelor
  //    DST; la granițe alege determinist una dintre variantele valide).
  const off2 = viennaOffsetMinutes(corrected);

  // 5) Formatare ±HH:MM.
  const sign = off2 < 0 ? "-" : "+";
  const abs = Math.abs(off2);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return `${sign}${hh}:${mm}`;
}
