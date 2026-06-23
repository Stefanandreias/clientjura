// lib/api/auth-interceptor.ts
// Interceptorul global pe window.fetch a fost eliminat: refresh-on-401 este
// gestionat acum direct în lib/api/api.ts (request()), iar 401-urile venite de
// la servicii terțe (Stripe, Pusher, video) nu mai pot deloga utilizatorul.
// Rămâne doar helper-ul de expirare folosit de SessionExpiryDialog.

import { TokenStorage } from '@/lib/cookies/token-storage';

/**
 * Get token expiration time in milliseconds
 * SAFE: Read-only operation
 */
export function getTokenExpirationTime(): number | null {
  const token = TokenStorage.getAccessToken();
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000;
  } catch {
    return null;
  }
}
