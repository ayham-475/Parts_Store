'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingCart,
  Menu,
  X,
  UserPlus,
  LogIn,
  ChevronLeft,
  Heart,
} from 'lucide-react';
import { GUEST_NAV_ITEMS } from '../../features/data/landingData';
import CartModal from './CartModal';
import { useLogicProduct_cart_Comonents } from '../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

const BRAND_LOGO_SRC = '/furniture/brand-logo.svg';

export default function GuestHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(
    GUEST_NAV_ITEMS[0]?.href || '#hero'
  );

  const { cartCount } = useLogicProduct_cart_Comonents();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleSmoothScroll = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
    href: string
  ) => {
    setIsMobileMenuOpen(false);

    if (href.startsWith('#')) {
      e.preventDefault();
      setActiveItem(href);

      const targetId = href.substring(1);
      const element = document.getElementById(targetId);

      if (element) {
        const headerOffset = window.innerWidth < 1024 ? 76 : 90;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition =
          elementPosition + window.scrollY - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth',
        });
      } else {
        router.push(`/${href}`);
      }
    }
  };

  return (
    <>
      <header
        dir="rtl"
        className="w-full bg-[#0D1B2A]/95 backdrop-blur-md border-b border-[#1D3550] sticky top-0 z-50 shadow-[0_6px_28px_rgba(6,13,22,0.32)]"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-[72px] sm:h-[80px] lg:h-[86px] flex items-center justify-between gap-3">
          {/* اليمين: زر القائمة للهاتف والتابلت + شعار رُوَاق */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={isMobileMenuOpen}
              className="lg:hidden w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#13263B] hover:bg-[#19334F] border border-[#25476B] flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-[#E5B85C]" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <Link
              href="/"
              onClick={(e) => {
                if (pathname === '/') handleSmoothScroll(e, '#hero');
              }}
              aria-label="رُوَاق المفروشات - الرئيسية"
              className="flex items-center gap-2.5 group shrink-0 focus:outline-none"
            >
              <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full p-[2px] bg-gradient-to-br from-[#FDE68A] via-[#C8922D] to-[#785012] shadow-md group-hover:scale-[1.04] transition-transform">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#0D1B2A] flex items-center justify-center">
                  <img
                    src={BRAND_LOGO_SRC}
                    alt="شعار رُوَاق المفروشات"
                    className="w-full h-full object-cover select-none"
                  />
                </div>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-[20px] sm:text-[23px] font-black text-white leading-none tracking-tight">
                  رُوَاق
                </span>
                <span className="text-[8.5px] sm:text-[9.5px] font-extrabold text-[#E5B85C] tracking-[0.14em] mt-1 uppercase">
                  RIWAQ FURNITURE
                </span>
              </div>
            </Link>

            <div
              aria-hidden="true"
              className="hidden lg:block h-9 w-px bg-gradient-to-b from-transparent via-[#25476B] to-transparent mr-1"
            />
          </div>

          {/* الوسط: روابط التنقل للشاشات الكبيرة */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-1 xl:gap-1.5"
          >
            {GUEST_NAV_ITEMS.map((item) => {
              const isActive = pathname === '/' && activeItem === item.href;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleSmoothScroll(e, item.href)}
                  className={`relative px-3.5 xl:px-4 py-2.5 rounded-lg text-[14px] xl:text-[14.5px] transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#152B42] text-white font-extrabold'
                      : 'text-slate-200 hover:text-white hover:bg-[#13263B]/70 font-bold'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 right-3 left-3 h-[3px] bg-[#E5B85C] rounded-t-full" />
                  )}
                </Link>
              );
            })}
            <Link
              href="/products"
              className={`px-3.5 py-2.5 rounded-lg text-[14px] font-bold transition-all whitespace-nowrap ${
                pathname === '/products'
                  ? 'bg-[#152B42] text-[#E5B85C] font-black'
                  : 'text-[#E5B85C] hover:text-white hover:bg-[#13263B]/70'
              }`}
            >
              الكتالوج الكامل
            </Link>
          </nav>

          {/* اليسار: أزرار الحساب والمفضلة والسلة */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              href="/register"
              className="hidden sm:inline-flex h-[40px] lg:h-[42px] px-4 lg:px-5 rounded-xl bg-gradient-to-b from-[#E5B85C] to-[#C8922D] hover:from-[#D4A03E] hover:to-[#B27D1D] text-[#0D1B2A] font-black text-[13px] lg:text-[13.5px] items-center justify-center shadow-md shadow-amber-500/15 transition-all shrink-0"
            >
              إنشاء حساب
            </Link>

            <Link
              href="/login"
              className="h-10 sm:h-[40px] lg:h-[42px] px-3 sm:px-4 lg:px-5 rounded-xl bg-[#13263B] hover:bg-[#19334F] border border-[#25476B] text-white font-bold text-[12.5px] sm:text-[13px] lg:text-[13.5px] flex items-center justify-center gap-1.5 transition-colors shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 sm:hidden text-[#E5B85C]" />
              <span>
                <span className="sm:hidden">دخول</span>
                <span className="hidden sm:inline">تسجيل الدخول</span>
              </span>
            </Link>

            <Link
              href="/favorites"
              aria-label="المفضلة"
              className="hidden md:flex w-10 h-10 lg:w-[42px] lg:h-[42px] rounded-xl bg-[#13263B] hover:bg-[#19334F] border border-[#25476B] items-center justify-center text-slate-200 hover:text-rose-400 transition-colors shrink-0"
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="سلة المشتريات"
              className="relative w-10 h-10 sm:w-[42px] sm:h-[40px] lg:w-[44px] lg:h-[42px] rounded-xl bg-[#13263B] hover:bg-[#19334F] border border-[#25476B] flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            >
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-slate-100" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-[#C8922D] text-[#0D1B2A] font-black text-[10.5px] flex items-center justify-center shadow">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* قائمة الجوال والتابلت */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-[#102033] border-t border-[#1D3550] px-4 pt-3 pb-6 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
            <nav aria-label="قائمة الجوال" className="flex flex-col gap-1.5 mb-5">
              {GUEST_NAV_ITEMS.map((item) => {
                const isActive = pathname === '/' && activeItem === item.href;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleSmoothScroll(e, item.href)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-[14.5px] transition-colors ${
                      isActive
                        ? 'bg-[#17304A] text-white font-black border border-[#C8922D]/40'
                        : 'text-slate-200 hover:bg-[#142940] font-bold'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronLeft
                      className={`w-4 h-4 ${
                        isActive ? 'text-[#E5B85C]' : 'text-slate-500'
                      }`}
                    />
                  </Link>
                );
              })}
              <Link
                href="/products"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3 rounded-xl text-[14.5px] text-[#E5B85C] bg-[#142940] font-black"
              >
                <span>تصفح الكتالوج الكامل</span>
                <ChevronLeft className="w-4 h-4" />
              </Link>
              <Link
                href="/favorites"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3 rounded-xl text-[14.5px] text-slate-200 hover:bg-[#142940] font-bold"
              >
                <span>المفضلة</span>
                <Heart className="w-4 h-4 text-rose-400" />
              </Link>
            </nav>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-4 border-t border-[#1D3550]">
              <Link
                href="/register"
                onClick={() => setIsMobileMenuOpen(false)}
                className="h-12 rounded-xl bg-gradient-to-b from-[#E5B85C] to-[#C8922D] text-[#0D1B2A] font-black text-[14px] flex items-center justify-center gap-2 shadow-md"
              >
                <UserPlus className="w-4 h-4" />
                <span>إنشاء حساب (عميل / معرض / مشاريع)</span>
              </Link>

              <Link
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="sm:hidden h-11 rounded-xl bg-[#13263B] border border-[#25476B] text-white font-bold text-[13.5px] flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4 text-[#E5B85C]" />
                <span>تسجيل الدخول</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
