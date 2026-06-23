// lib/cookies/token-storage.ts
// Service pentru gestionarea token-urilor în cookies

// Hint de sesiune (NU conține token): semnalează că o sesiune probabil există,
// chiar și după ce access token-ul (1h) expiră. Trăiește cât refresh cookie-ul
// (~7 zile) ca bootstrap-ul să poată încerca recuperarea prin refresh-on-401.
const SESSION_HINT = 'juravia_auth';
const SESSION_HINT_MAX_AGE = 7 * 24 * 60 * 60; // 7 zile (≈ refresh lifetime)

export class TokenStorage {
  /**
   * Salvează access token în cookie
   * CRITICAL: maxAge must match backend JWT lifetime!
   */
  static setAccessToken(token: string): void {
    const maxAge = 60 * 60; // 1 hour (PRODUCTION)
    document.cookie = `access_token=${token}; path=/; max-age=${maxAge}; SameSite=Lax`;
    // Orice stocare reușită de access token (login/Google/OTP/refresh) marchează
    // o sesiune activă pentru bootstrap.
    this.setSessionHint();
  }

  /**
   * Hint de sesiune (readable, fără token). Setat la stocarea access token-ului.
   */
  static setSessionHint(): void {
    document.cookie = `${SESSION_HINT}=1; path=/; max-age=${SESSION_HINT_MAX_AGE}; SameSite=Lax`;
  }

  /**
   * Există hint de sesiune? (folosit de bootstrap pentru a decide dacă să verifice
   * profilul, fără a putea citi refresh cookie-ul HttpOnly).
   */
  static hasSessionHint(): boolean {
    if (typeof document === 'undefined') return false;
    return !!document.cookie.match(new RegExp(`(?:^|; )${SESSION_HINT}=([^;]*)`));
  }

  /**
   * Șterge hint-ul de sesiune.
   */
  static removeSessionHint(): void {
    document.cookie = `${SESSION_HINT}=; path=/; max-age=0`;
  }

  /**
   * Obține access token din cookie
   */
  static getAccessToken(): string | null {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.match(/(?:^|; )access_token=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : null;
  }

  /**
   * Șterge access token din cookie
   */
  static removeAccessToken(): void {
    document.cookie = 'access_token=; path=/; max-age=0';
  }

  /**
   * Verifică dacă există access token valid
   */
  static hasAccessToken(): boolean {
    return !!this.getAccessToken();
  }

  // Refresh token-ul este un cookie HttpOnly gestionat exclusiv de Django
  // (set/rotate/delete) — nu poate fi citit sau șters din JavaScript.

  /**
   * Curăță token-urile gestionate de frontend (refresh token-ul HttpOnly
   * este invalidat doar de backend, la logout).
   */
  static clearAll(): void {
    this.removeAccessToken();
    this.removeSessionHint();

    // Extra: șterge orice alte cookie-uri legate de auth
    document.cookie = 'csrftoken=; path=/; max-age=0';
  }
}