'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShoppingCart,
  Menu,
  X,
  UserPlus,
  LogIn,
  ChevronLeft,
  ShieldCheck,
  Truck,
  Phone,
} from 'lucide-react';
import { GUEST_NAV_ITEMS } from '../../features/data/landingData';
import CartModal from './CartModal';
import { useLogicProduct_cart_Comonents } from '../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

const BRAND_LOGO_SRC = '/شعار غيار.jfif';

export default function GuestHeader() {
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
        const headerOffset = window.innerWidth < 1024 ? 76 : 108;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition =
          elementPosition + window.scrollY - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth',
        });
      }
    }
  };

  return (
    <>
      <header
        dir="rtl"
        className="w-full sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-zinc-200 shadow-[0_4px_20px_-6px_rgba(24,24,27,0.08)]"
      >
        {/* شريط علوي رفيع للمزايا وخدمة العملاء (كما في المتاجر الواقعية) */}
        <div className="bg-[#18181B] text-zinc-200 text-[11px] font-bold border-b border-zinc-800">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 truncate">
              <span className="inline-flex items-center gap-1.5 text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                <span>قطع غيار أصلية ومضمونة 100%</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-zinc-300">
                <Truck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>شحن سريع لصنعاء وجميع المحافظات</span>
              </span>
            </div>

            <a
              href="tel:+967779549785"
              className="hidden md:inline-flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors shrink-0"
            >
              <Phone className="w-3 h-3 text-[#DC2626]" />
              <span>خدمة العملاء:</span>
              <span dir="ltr" className="font-black text-white">
                779 549 785
              </span>
            </a>
          </div>
        </div>

        {/* شريط الهيدر الرئيسي الأبيض */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-[68px] sm:h-[74px] flex items-center justify-between gap-3">
          {/* اليمين: زر القائمة للهاتف + الشعار */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={isMobileMenuOpen}
              className="lg:hidden w-10 h-10 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 flex items-center justify-center text-zinc-800 transition-colors cursor-pointer shrink-0"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-[#DC2626]" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <Link
              href="/"
              onClick={(e) => handleSmoothScroll(e, '#hero')}
              aria-label="متجر غيار لقطع الغيار - الرئيسية"
              className="flex items-center gap-2.5 sm:gap-3 group shrink-0 focus:outline-none"
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden border-2 border-[#18181B] shadow-sm group-hover:border-[#DC2626] transition-colors bg-[#18181B] shrink-0">
                <img
                  src={BRAND_LOGO_SRC}
                  alt="شعار متجر غيار لقطع الغيار"
                  fetchPriority="high"
                  className="w-full h-full object-cover select-none"
                />
              </div>

              <div className="flex flex-col text-right">
                <span className="text-[20px] sm:text-[23px] font-black text-[#18181B] leading-none tracking-tight">
                  غِـيَـار
                </span>
                <span className="text-[9.5px] sm:text-[10px] font-extrabold text-[#DC2626] mt-1">
                  لقطع غيار السيارات
                </span>
              </div>
            </Link>
          </div>

          {/* الوسط: روابط التنقل */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-1"
          >
            {GUEST_NAV_ITEMS.map((item) => {
              const isActive = activeItem === item.href;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleSmoothScroll(e, item.href)}
                  className={`relative px-3.5 xl:px-4 py-2 rounded-xl text-[14px] transition-all duration-150 ${
                    isActive
                      ? 'text-[#DC2626] bg-red-50/70 font-black'
                      : 'text-zinc-700 hover:text-[#18181B] hover:bg-zinc-100 font-bold'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute -bottom-[15px] right-3 left-3 h-[3px] bg-[#DC2626] rounded-t-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* اليسار: أزرار الحساب والسلة */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              href="/login"
              className="h-10 sm:h-[42px] px-3 sm:px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-[#18181B] font-extrabold text-[12.5px] sm:text-[13.5px] flex items-center justify-center gap-1.5 transition-colors shrink-0"
            >
              <LogIn className="w-4 h-4 text-[#DC2626]" />
              <span>
                <span className="sm:hidden">دخول</span>
                <span className="hidden sm:inline">تسجيل الدخول</span>
              </span>
            </Link>

            <Link
              href="/register"
              className="hidden sm:inline-flex h-[42px] px-4 lg:px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-black text-[13px] lg:text-[13.5px] items-center justify-center shadow-sm shadow-red-600/20 hover:-translate-y-0.5 transition-all shrink-0"
            >
              إنشاء حساب
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="سلة المشتريات"
              className="relative h-10 sm:h-[42px] px-3 sm:px-3.5 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 shadow-sm"
            >
              <ShoppingCart className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              <span className="hidden md:inline text-[12.5px] font-black">
                السلة
              </span>
              <span className="w-5 h-5 rounded-full bg-[#DC2626] text-white font-black text-[10.5px] flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* القائمة المنزلقة للجوال */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-zinc-200 px-4 pt-3 pb-6 shadow-xl animate-in fade-in slide-in-from-top-2 duration-200">
            <nav aria-label="قائمة الجوال" className="flex flex-col gap-1 mb-5">
              {GUEST_NAV_ITEMS.map((item) => {
                const isActive = activeItem === item.href;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleSmoothScroll(e, item.href)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-[14.5px] transition-colors ${
                      isActive
                        ? 'bg-red-50 text-[#DC2626] font-black border border-red-200'
                        : 'text-zinc-700 hover:bg-zinc-100 font-bold'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronLeft
                      className={`w-4 h-4 ${
                        isActive ? 'text-[#DC2626]' : 'text-zinc-400'
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-4 border-t border-zinc-200">
              <Link
                href="/register"
                onClick={() => setIsMobileMenuOpen(false)}
                className="h-12 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-black text-[14px] flex items-center justify-center gap-2 shadow-sm"
              >
                <UserPlus className="w-4 h-4" />
                <span>إنشاء حساب جديد</span>
              </Link>

              <Link
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="sm:hidden h-11 rounded-xl bg-zinc-100 border border-zinc-200 text-[#18181B] font-bold text-[13.5px] flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4 text-[#DC2626]" />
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
