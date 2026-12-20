import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SELLER_PATHS = [
  '/dashboard',
  '/inventory',
  '/orders',
  '/sales',
  '/dues',
  '/finance',
];

const BUYER_PATHS = [
  '/client',
  '/garage',
  '/my-orders',
  '/checkout',
  '/favorites',
  '/account',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('ghyar_token')?.value;
  const role = request.cookies.get('ghyar_role')?.value;
  
  const isSellerRoute = SELLER_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  const isBuyerRoute = BUYER_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );

  // 1. منع غير المسجلين من دخول المسارات المحمية
  if ((isSellerRoute || isBuyerRoute) && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. منع العميل من دخول لوحة التاجر
  if (isSellerRoute && role && role !== 'seller') {
    return NextResponse.redirect(new URL('/client', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};