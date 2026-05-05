import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Daftar halaman yang memerlukan autentikasi
const protectedRoutes = ['/dashboard', '/posts'];

// Daftar halaman yang hanya bisa diakses saat belum login
const authRoutes = ['/login', '/register'];

export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;
  const { pathname } = request.nextUrl;

  // Redirect ke /login jika belum login dan mencoba akses halaman protected
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));
  if (isProtected && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Redirect ke /dashboard jika sudah login dan mencoba akses halaman auth
  const isAuthPage = authRoutes.some((route) => pathname === route);
  if (isAuthPage && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
