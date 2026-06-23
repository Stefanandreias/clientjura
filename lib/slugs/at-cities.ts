// lib/slugs/at-cities.ts
// Deterministic fallback list of well-known Austrian cities, mapped from URL
// slug → canonical city name (de-AT spelling, as stored in the DB).
//
// WHY THIS EXISTS:
//   City-route validity is normally resolved against the dynamic
//   `filter_stats.cities` list (distinct vendor_profile.address.city of active
//   lawyers). That list is cached frontend-side (unstable_cache, 1h) and the
//   backend sets `filter_stats = None` whenever the stats aggregation throws.
//   A single transient backend hiccup therefore poisons the cached city list
//   with `[]` for up to an hour, which makes EVERY valid city slug (Linz, Wien,
//   Graz, …) resolve to "unknown" → notFound() → intermittent 404s.
//
//   This static allowlist is used ONLY as a fallback when the dynamic list does
//   not resolve a slug, so valid major cities never 404 because of a stale/empty
//   cache. Genuinely invalid slugs are still rejected (they match neither the
//   dynamic list nor this allowlist). The dynamic list stays the primary source
//   of truth, so less common municipalities keep working as before.

/**
 * slug → canonical de-AT city name.
 * Includes the German/English Wien↔Vienna alias and a few common short forms.
 * Keys MUST be lowercase slugs (output of cityToSlug).
 */
export const KNOWN_AT_CITIES: Record<string, string> = {
  // Landeshauptstädte + Statutarstädte
  wien: "Wien",
  vienna: "Wien", // EN alias → canonical DE
  graz: "Graz",
  linz: "Linz",
  salzburg: "Salzburg",
  innsbruck: "Innsbruck",
  klagenfurt: "Klagenfurt",
  "klagenfurt-am-woerthersee": "Klagenfurt",
  villach: "Villach",
  wels: "Wels",
  "sankt-poelten": "Sankt Pölten",
  "st-poelten": "Sankt Pölten",
  eisenstadt: "Eisenstadt",
  bregenz: "Bregenz",
  "wiener-neustadt": "Wiener Neustadt",
  steyr: "Steyr",
  dornbirn: "Dornbirn",
  feldkirch: "Feldkirch",

  // Weitere größere Städte / Bezirksstädte
  leonding: "Leonding",
  klosterneuburg: "Klosterneuburg",
  baden: "Baden",
  wolfsberg: "Wolfsberg",
  leoben: "Leoben",
  krems: "Krems an der Donau",
  "krems-an-der-donau": "Krems an der Donau",
  traun: "Traun",
  amstetten: "Amstetten",
  kapfenberg: "Kapfenberg",
  hallein: "Hallein",
  kufstein: "Kufstein",
  traiskirchen: "Traiskirchen",
  schwechat: "Schwechat",
  braunau: "Braunau am Inn",
  "braunau-am-inn": "Braunau am Inn",
  stockerau: "Stockerau",
  saalfelden: "Saalfelden am Steinernen Meer",
  tulln: "Tulln an der Donau",
  hohenems: "Hohenems",
  spittal: "Spittal an der Drau",
  "spittal-an-der-drau": "Spittal an der Drau",
  telfs: "Telfs",
  perchtoldsdorf: "Perchtoldsdorf",
  bludenz: "Bludenz",
  lustenau: "Lustenau",
  gmunden: "Gmunden",
  moedling: "Mödling",
  ternitz: "Ternitz",
  feldkirchen: "Feldkirchen in Kärnten",
};

/**
 * Resolve a URL slug to a known Austrian city name, or null if not known.
 */
export function knownCityFromSlug(slug: string): string | null {
  if (!slug) return null;
  return KNOWN_AT_CITIES[slug.toLowerCase().trim()] ?? null;
}
