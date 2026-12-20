import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SELLER_PATHS = [
  '/dashboard',
  '/inventory',
  '/orders',
  '/Pricing_Requests',
  '/sales',
  '/dues',
  '/finance',
  '/profile',
  '/notifications',
  '/settings',
  '/security',
];

const BUYER_PATHS = [
  '/client',
  '/workshop',
  '/workshops',
  '/garage',
  '/my-orders',
  '/rfq',
  '/frq',
  '/account',
  '/payments',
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

  // 2. منع العميل أو المشتري التجاري من دخول لوحة المعرض/التاجر
  if (isSellerRoute && role && role !== 'seller') {
    const target = role === 'workshop' ? '/workshop' : '/client';
    return NextResponse.redirect(new URL(target, request.url));
  }

  // 3. فصل بوابة العملاء الأفراد عن بوابة المشاريع والمصممين
  if (
    (pathname === '/workshop' ||
      pathname.startsWith('/workshop/') ||
      pathname === '/workshops' ||
      pathname.startsWith('/workshops/')) &&
    role === 'customer'
  ) {
    return NextResponse.redirect(new URL('/client', request.url));
  }

  if (pathname.startsWith('/client') && role === 'workshop') {
    return NextResponse.redirect(new URL('/workshop', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
