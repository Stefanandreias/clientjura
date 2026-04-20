// lib/cookies/token-storage.ts
// Service pentru gestionarea token-urilor în cookies

export class TokenStorage {
  /**
   * Salvează access token în cookie
   * CRITICAL: maxAge must match backend JWT lifetime!
   */
  static setAccessToken(token: string): void {
    const maxAge = 60 * 60; // 1 hour (PRODUCTION)
    document.cookie = `access_token=${token}; path=/; max-age=${maxAge}; SameSite=Lax`;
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

  /**
   * Verifică dacă există refresh token
   */
  static hasRefreshToken(): boolean {
    if (typeof document === 'undefined') return false;
    return !!(
      document.cookie.match(/(?:^|; )refresh_token=([^;]*)/) ||
      document.cookie.match(/(?:^|; )refresh=([^;]*)/) ||
      document.cookie.match(/(?:^|; )refreshToken=([^;]*)/)
    );
  }

  /**
   * Încearcă să șteargă refresh token (chiar dacă e HttpOnly)
   * Backend-ul trebuie să îl șteargă, dar încercăm și din frontend
   */
  static removeRefreshToken(): void {
    // Încearcă toate variantele posibile de nume
    document.cookie = 'refresh_token=; path=/; max-age=0';
    document.cookie = 'refresh=; path=/; max-age=0';
    document.cookie = 'refreshToken=; path=/; max-age=0';
  }

  /**
   * Curăță TOATE token-urile (access + refresh + orice altceva)
   */
  static clearAll(): void {
    this.removeAccessToken();
    this.removeRefreshToken();
    
    // Extra: șterge orice alte cookie-uri legate de auth
    document.cookie = 'csrftoken=; path=/; max-age=0';
    
    console.log('[TokenStorage] All tokens cleared');
  }
}