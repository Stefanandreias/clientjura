'use client';

/**
 * No-op: interceptorul global de fetch a fost eliminat.
 * Refresh-on-401 este gestionat în lib/api/api.ts.
 * Componenta nu mai este montată în app/providers.tsx.
 */
export function AuthInitializer() {
  return null;
}
