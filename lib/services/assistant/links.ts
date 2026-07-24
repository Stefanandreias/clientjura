import type { AssistantResultLink } from "./types";

/**
 * Guarded handling of the backend's `results_link`.
 *
 * The backend only emits this link when the public results page can
 * faithfully reproduce the search, and it builds both the path and the label
 * itself. The frontend never derives counts, filters, labels or URLs — it
 * either renders exactly what arrived, or nothing at all.
 *
 * Because the value is a backend string that becomes an href, it passes a
 * strict allowlist first: relative internal results paths only.
 */

const RESULTS_PREFIX = "/rechtsanwaelte";
const MAX_PATH_CHARS = 2048;
const MAX_LABEL_CHARS = 120;

export type AssistantResultsCta = {
  path: string;
  label: string;
};

/**
 * A path is safe only when it is a relative Juravia results path.
 *
 * Rejected: empty values, absolute URLs (`https://…`), protocol-relative
 * URLs (`//host`), `javascript:` / `data:` and any other scheme, backslashes
 * (browsers may normalise `\` to `/`), whitespace and control characters,
 * and any path outside the `/rechtsanwaelte` results segment.
 */
export function isSafeResultsPath(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.length === 0 || value.length > MAX_PATH_CHARS) return false;

  // No whitespace, C0 control characters or DEL anywhere in the href.
  if (/[\s\u0000-\u001f\u007f]/.test(value)) return false;
  // No backslashes, and no scheme of any kind.
  if (value.includes("\\") || value.includes("://") || value.includes(":")) {
    return false;
  }
  // Relative, and never protocol-relative.
  if (!value.startsWith("/") || value.startsWith("//")) return false;

  // Exactly the results list, one of its sub-paths, or a filtered variant.
  return (
    value === RESULTS_PREFIX ||
    value.startsWith(`${RESULTS_PREFIX}/`) ||
    value.startsWith(`${RESULTS_PREFIX}?`)
  );
}

function isUsableLabel(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= MAX_LABEL_CHARS
  );
}

/**
 * Convert a backend result link into a renderable CTA, or `null` when it is
 * missing or fails the guard. The label is used verbatim (trimmed only);
 * a missing or implausible label suppresses the CTA rather than inviting a
 * frontend-invented replacement.
 */
export function toResultsCta(
  link: AssistantResultLink | null | undefined,
): AssistantResultsCta | null {
  if (!link) return null;
  if (!isSafeResultsPath(link.path)) return null;
  if (!isUsableLabel(link.label)) return null;

  return { path: link.path, label: link.label.trim() };
}

/** Re-validate a CTA restored from sessionStorage against the same rules. */
export function sanitizeResultsCta(
  value: unknown,
): AssistantResultsCta | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const candidate = value as Record<string, unknown>;
  if (!isSafeResultsPath(candidate.path)) return undefined;
  if (!isUsableLabel(candidate.label)) return undefined;

  return { path: candidate.path, label: (candidate.label as string).trim() };
}
