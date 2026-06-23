// lib/slugs/city.ts
// City slug helpers for Austrian cities (de-AT)
// Used for SEO-friendly URLs: "Sankt Pölten" → "sankt-poelten"

/**
 * German umlaut & special character map (Austrian standard)
 * ö→oe, ä→ae, ü→ue, ß→ss
 */
const GERMAN_CHAR_MAP: Record<string, string> = {
  ö: "oe",
  Ö: "oe",
  ä: "ae",
  Ä: "ae",
  ü: "ue",
  Ü: "ue",
  ß: "ss",
};

/**
 * Convert a city name to a URL-safe slug.
 *
 * Examples:
 *   "Wien"                       → "wien"
 *   "Sankt Pölten"               → "sankt-poelten"
 *   "Klagenfurt am Wörthersee"   → "klagenfurt-am-woerthersee"
 *   "Innsbruck"                  → "innsbruck"
 *
 * Rules:
 *   1. Replace German umlauts (ö→oe, ä→ae, ü→ue, ß→ss)
 *   2. Strip remaining diacritics (NFD normalization)
 *   3. Lowercase
 *   4. Replace spaces & non-alphanumeric with hyphens
 *   5. Collapse multiple hyphens
 *   6. Trim leading/trailing hyphens
 */
export function cityToSlug(city: string | null | undefined): string {
  if (!city) return "";

  // Step 1: Replace German special characters
  let result = "";
  for (const char of city) {
    result += GERMAN_CHAR_MAP[char] ?? char;
  }

  // Step 2: Normalize remaining diacritics (e.g. é → e)
  result = result.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // Step 3-6: Lowercase, replace non-alphanumeric, collapse hyphens
  return result
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Resolve a slug back to the original city name using a list of valid cities.
 *
 * @param slug   The URL slug (e.g. "sankt-poelten")
 * @param cities Array of city names from backend (e.g. ["Wien", "Sankt Pölten"])
 * @returns      The matching city name, or null if not found
 *
 * Example:
 *   slugToCity("wien", ["Wien", "Graz"])               → "Wien"
 *   slugToCity("sankt-poelten", ["Sankt Pölten"])     → "Sankt Pölten"
 *   slugToCity("invalid", ["Wien"])                    → null
 */
export function slugToCity(slug: string, cities: string[]): string | null {
  if (!slug || !cities?.length) return null;

  const normalizedSlug = slug.toLowerCase().trim();

  for (const city of cities) {
    if (cityToSlug(city) === normalizedSlug) {
      return city;
    }
  }

  return null;
}

/**
 * Check if a slug matches any city in the list.
 * Useful for routing logic in catch-all routes.
 */
export function isCitySlug(slug: string, cities: string[]): boolean {
  return slugToCity(slug, cities) !== null;
}