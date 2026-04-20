/**
 * Configurație centralizată pentru rute publice și protected
 * 
 * Modifică acest fișier pentru a adăuga/șterge rute din protecție
 */

export const routes = {
  /**
   * Rute publice - accesibile fără autentificare
   */
  public: [
    '/',
    '/about',
    '/support',
    '/contact',
    '/avocati',                    // ✅ NEW: Landing page avocați
    '/avocati/rezultate',          // ✅ NEW: Search results
    '/avocati/[id]',               // ✅ NEW: Profil avocat (viitor)
  ],

  /**
   * Rute protected - necesită autentificare
   * Dacă user-ul nu e autentificat → redirect la homepage
   */
  protected: [
    '/myaccount',
    '/myaccount/profile',
    '/myaccount/security',
    '/myaccount/programari',
    '/myaccount/payment',
    '/myaccount/privacy',
    '/session',
    // Adaugă aici alte rute protected
  ],

  /**
   * Homepage - unde se redirectează user-ii neautentificați
   */
  homepage: '/',
} as const;

/**
 * Helper: verifică dacă o rută e publică
 */
export function isPublicRoute(pathname: string): boolean {
  return routes.public.some(route => {
    // Exact match
    if (route === pathname) return true;
    
    // Pattern match pentru rute dinamice (ex: /avocati/[id])
    const pattern = new RegExp(`^${route.replace(/\[.*?\]/g, '[^/]+')}$`);
    return pattern.test(pathname);
  });
}

/**
 * Helper: verifică dacă o rută e protected
 */
export function isProtectedRoute(pathname: string): boolean {
  return routes.protected.some(route => {
    // Exact match SAU începe cu ruta (pentru subrute)
    return pathname === route || pathname.startsWith(`${route}/`);
  });
}