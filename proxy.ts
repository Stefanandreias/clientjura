import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isProtectedRoute, routes } from './config/routes';

/**
 * Next.js 16 Proxy
 * Înlocuiește middleware.ts (deprecated)
 * 
 * Protejează rutele private și redirectează către homepage
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip pentru assets, API routes și fișiere statice
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Verifică dacă ruta e protected
  if (isProtectedRoute(pathname)) {
    const accessToken = request.cookies.get('access_token');
    
    if (!accessToken) {
      const homepageUrl = new URL(routes.homepage, request.url);
      homepageUrl.searchParams.set('login', 'true');
      
      return NextResponse.redirect(homepageUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};