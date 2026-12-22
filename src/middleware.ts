import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// صفحات لوحة الإدارة (للمدير والموظفين فقط)
const ADMIN_PATHS = [
  '/dashboard',
  '/inventory',
  '/orders',
  '/sales',
  '/dues',
  '/finance',
];

// صفحات العميل المسجل
const CUSTOMER_PATHS = [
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

  const isAdminRoute = ADMIN_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  const isCustomerRoute = CUSTOMER_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );

  // 1. إذا لم يكن مسجّل دخول ويحاول دخول صفحة محمية -> ارجع إلى تسجيل الدخول
  if ((isAdminRoute || isCustomerRoute) && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. إذا حاول فتح لوحة الإدارة وليس مديراً -> وجّهه إلى الصفحة الرئيسية (أو '/client')
  if (isAdminRoute && role !== 'admin') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};