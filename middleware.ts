// middleware.ts
import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import type { Session } from 'next-auth';

export default auth((req: NextRequest & { auth: Session | null }) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const isAuthPage = pathname.startsWith('/login');
  const isDashboard =
    !isAuthPage && !pathname.startsWith('/api') && pathname !== '/';

  // Not authenticated → redirect to /login
  if (isDashboard && !session) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Already authenticated and on login page → dashboard
  if (isAuthPage && session) {
    return NextResponse.redirect(new URL('/overview', req.url));
  }

  let response = NextResponse.next();

  // Root redirect
  if (pathname === '/') {
    if (session) response = NextResponse.redirect(new URL('/overview', req.url));
    else response = NextResponse.redirect(new URL('/login', req.url));
  }

  // Si la ruta es privada, aplicamos cabeceras anti-caché estrictas
  // Esto previene que el navegador guarde la página y la muestre al presionar el botón "Atrás" luego de cerrar sesión.
  if (isDashboard || pathname === '/') {
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    // Prevenir el guardado en disco del navegador
    response.headers.set('Surrogate-Control', 'no-store');
  }

  return response;
});

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
