'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingCart,
  Car,
  ChevronDown,
  Package,
  Heart,
  User,
  LogOut,
  Menu,
  X,
  Check,
  Plus,
  Search,
  LayoutGrid,
  Sparkles,
  ShieldCheck,
  Truck,
  Phone,
} from 'lucide-react';
import CartModal from '../layout/CartModal';
import { useDialog } from '../../Hooks/UseContext/useDialog';
import { useToast } from '../../Hooks/UseContext/useToast';
import { useLogicProduct_cart_Comonents } from '../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

export interface LoggedInBuyerUser {
  id: number | string;
  full_name: string;
  phone: string;
  email?: string | null;
  user_Role?: 'customer' | 'seller' | 'admin';
  user_role?: 'customer' | 'seller' | 'admin';
}

interface GarageVehicleOption {
  id: string;
  label: string;
  engine: string;
}

interface BuyerNavLinkItem {
  id: string;
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

const CUSTOMER_GARAGE_MOCK: GarageVehicleOption[] = [
  { id: 'veh-1', label: 'تويوتا كورولا 2021', engine: '1.8L بنزين' },
  { id: 'veh-2', label: 'تويوتا كامري 2018', engine: '2.5L 4-Cylinder' },
];

const BRAND_LOGO_SRC = '/شعار غيار.jfif';

interface BuyerHeaderProps {
  user: LoggedInBuyerUser;
}

export default function BuyerHeader({ user }: BuyerHeaderProps) {
  const pathname = usePathname();
  const { cartCount } = useLogicProduct_cart_Comonents();
  const router = useRouter();
  const dialog = useDialog();
  const { toast } = useToast();

  const defaultHomePath = '/';
  const vehiclesList = CUSTOMER_GARAGE_MOCK;

  const navLinks = useMemo<BuyerNavLinkItem[]>(
    () => [
      { id: 'hero', href: '#hero', label: 'الرئيسية', icon: Search },
      {
        id: 'categories',
        href: '#categories',
        label: 'الأقسام',
        icon: LayoutGrid,
      },
      {
        id: 'products',
        href: '#products',
        label: 'المنتجات',
        icon: Car,
      },
      {
        id: 'offers',
        href: '#offers',
        label: 'العروض',
        icon: Sparkles,
      },
      {
        id: 'orders-page',
        href: '/client/orders',
        label: 'طلباتي',
        icon: Package,
      },
    ],
    []
  );

  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    vehiclesList[0]?.id ?? ''
  );
  const [activeSection, setActiveSection] = useState<string>('#hero');
  const [isGarageOpen, setIsGarageOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const headerBarRef = useRef<HTMLDivElement | null>(null);
  const garageRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);
  const isManualScrollingRef = useRef<boolean>(false);
  const scrollLockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeVehicle =
    vehiclesList.find((v) => v.id === selectedVehicleId) ?? vehiclesList[0];

  const handleSectionNavigation = useCallback(
    (
      href: string,
      e?: React.MouseEvent<HTMLAnchorElement, MouseEvent>
    ) => {
      setIsMobileMenuOpen(false);
      setIsGarageOpen(false);
      setIsProfileOpen(false);

      if (!href.startsWith('#')) {
        return;
      }

      if (e) e.preventDefault();

      const targetId = href.substring(1);
      const targetElement = document.getElementById(targetId);

      if (targetElement) {
        setActiveSection(href);

        isManualScrollingRef.current = true;
        if (scrollLockTimerRef.current) {
          clearTimeout(scrollLockTimerRef.current);
        }
        scrollLockTimerRef.current = setTimeout(() => {
          isManualScrollingRef.current = false;
        }, 900);

        const stickyHeaderHeight =
          headerBarRef.current?.offsetHeight ??
          (window.innerWidth < 1024 ? 76 : 108);

        const elementTop = targetElement.getBoundingClientRect().top;
        const targetScrollY =
          elementTop + window.scrollY - stickyHeaderHeight - 10;

        window.scrollTo({
          top: Math.max(0, targetScrollY),
          behavior: 'smooth',
        });

        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', href);
        }
        return;
      }

      setActiveSection(href);
      const homeTarget =
        pathname === '/' || pathname === '/client' ? pathname : defaultHomePath;
      router.push(`${homeTarget}${href}`);
    },
    [defaultHomePath, pathname, router]
  );

  useEffect(() => {
    const savedVehId = localStorage.getItem('ghyar_active_vehicle_id');
    if (savedVehId && vehiclesList.some((v) => v.id === savedVehId)) {
      setSelectedVehicleId(savedVehId);
    } else if (vehiclesList[0]) {
      setSelectedVehicleId(vehiclesList[0].id);
    }
  }, [vehiclesList]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash && navLinks.some((item) => item.href === hash)) {
      const timer = setTimeout(() => {
        handleSectionNavigation(hash);
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [pathname, navLinks, handleSectionNavigation]);

  useEffect(() => {
    const sectionLinks = navLinks.filter((item) => item.href.startsWith('#'));

    const handleScrollSpy = () => {
      if (isManualScrollingRef.current) return;

      const stickyHeaderHeight =
        headerBarRef.current?.offsetHeight ??
        (window.innerWidth < 1024 ? 76 : 108);
      const triggerPosition = window.scrollY + stickyHeaderHeight + 60;

      let currentMatchedHref = sectionLinks[0]?.href || '#hero';

      for (const link of sectionLinks) {
        const el = document.getElementById(link.id);
        if (!el) continue;

        const sectionTop = el.offsetTop;
        if (triggerPosition >= sectionTop) {
          currentMatchedHref = link.href;
        }
      }

      setActiveSection(currentMatchedHref);
    };

    handleScrollSpy();
    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, [navLinks, pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (garageRef.current && !garageRef.current.contains(e.target as Node)) {
        setIsGarageOpen(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsGarageOpen(false);
        setIsProfileOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      if (scrollLockTimerRef.current) {
        clearTimeout(scrollLockTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setIsGarageOpen(false);
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleSelectVehicle = (vehId: string) => {
    setSelectedVehicleId(vehId);
    localStorage.setItem('ghyar_active_vehicle_id', vehId);
    setIsGarageOpen(false);
    const chosen = vehiclesList.find((v) => v.id === vehId);
    if (chosen) {
      toast.info(`تم ضبط التوافق التلقائي على: ${chosen.label}`, 'سياراتي');
    }
  };

  const handleLogout = async () => {
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);

    const confirmed = await dialog.confirm({
      title: 'تسجيل الخروج',
      message: 'هل أنت متأكد من رغبتك في تسجيل الخروج من حسابك في المتجر؟',
      badge: user.full_name,
      variant: 'danger',
      confirmText: 'نعم، تسجيل الخروج',
      cancelText: 'إلغاء',
    });

    if (!confirmed) return;

    [
      'access_token',
      'current_user',
      'current_store',
      'current_staff_role',
      'ghyar_merchant_session_v1',
      'ghyar_active_vehicle_id',
    ].forEach((k) => localStorage.removeItem(k));

    if (typeof document !== 'undefined') {
      document.cookie = 'ghyar_token=; path=/; max-age=0; SameSite=Lax';
      document.cookie = 'ghyar_role=; path=/; max-age=0; SameSite=Lax';
    }

    window.dispatchEvent(new Event('ghyar-auth-changed'));
    toast.info('تم تسجيل الخروج بنجاح', 'إلى اللقاء');
    router.replace('/login');
  };

  const firstLetter = (user.full_name || 'م').trim().charAt(0);

  return (
    <>
      <header
        dir="rtl"
        className="w-full sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-zinc-200 shadow-[0_4px_20px_-6px_rgba(24,24,27,0.08)]"
      >
        {/* شريط علوي رفيع للمزايا */}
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

        <div
          ref={headerBarRef}
          className="max-w-[1360px] mx-auto px-3.5 sm:px-6 h-[68px] sm:h-[74px] flex items-center justify-between gap-2 sm:gap-3"
        >
          {/* 1. اليمين: زر القائمة للجوال + الشعار */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((p) => !p)}
              aria-label="القائمة"
              className="lg:hidden w-10 h-10 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-zinc-800 flex items-center justify-center transition-colors cursor-pointer"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-[#DC2626]" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <Link
              href="/"
              onClick={(e) => handleSectionNavigation('#hero', e)}
              className="flex items-center gap-2.5 group"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl overflow-hidden border-2 border-[#18181B] group-hover:border-[#DC2626] transition-colors bg-[#18181B] shrink-0">
                <img
                  src={BRAND_LOGO_SRC}
                  alt="شعار متجر غيار"
                  className="w-full h-full object-cover select-none"
                />
              </div>
              <div className="flex flex-col text-right">
                <span className="text-[20px] sm:text-[22px] font-black text-[#18181B] leading-none tracking-tight">
                  غِـيَـار
                </span>
                <span className="text-[9.5px] font-extrabold text-[#DC2626] mt-1">
                  لقطع غيار السيارات
                </span>
              </div>
            </Link>
          </div>

          {/* 2. الوسط: روابط المتجر */}
          <div className="hidden lg:flex items-center gap-1 min-w-0">
            <nav
              aria-label="التنقل الرئيسي"
              className="flex items-center gap-1"
            >
              {navLinks.map((link) => {
                const isHashLink = link.href.startsWith('#');
                const isActive = isHashLink
                  ? (pathname === '/' || pathname === '/client') &&
                    activeSection === link.href
                  : pathname === link.href;

                return (
                  <Link
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleSectionNavigation(link.href, e)}
                    className={`relative px-3 xl:px-3.5 py-2 rounded-xl text-[13.5px] flex items-center gap-1.5 transition-all whitespace-nowrap ${
                      isActive
                        ? 'text-[#DC2626] bg-red-50/70 font-black'
                        : 'text-zinc-700 hover:text-[#18181B] hover:bg-zinc-100 font-bold'
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.badge && (
                      <span className="px-1.5 py-0.2 rounded-full bg-[#DC2626] text-white text-[10px] font-black">
                        {link.badge}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute -bottom-[15px] right-2.5 left-2.5 h-[3px] bg-[#DC2626] rounded-t-full" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* 3. اليسار: منتقي السيارة + السلة + الحساب */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {activeVehicle && (
              <div ref={garageRef} className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setIsGarageOpen((p) => !p)}
                  className="h-10 lg:h-[42px] px-3 rounded-xl border bg-zinc-50 border-zinc-200 hover:border-[#DC2626]/50 text-[#18181B] flex items-center gap-2 text-right transition-all cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-lg bg-red-50 text-[#DC2626] flex items-center justify-center shrink-0">
                    <Car className="w-4 h-4" />
                  </div>
                  <div className="max-w-[135px] xl:max-w-[160px]">
                    <span className="block text-[9.5px] font-extrabold text-zinc-500 leading-none">
                      سيارتي
                    </span>
                    <span className="block text-[11.5px] font-black text-[#18181B] truncate mt-0.5">
                      {activeVehicle.label}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                </button>

                {isGarageOpen && (
                  <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl border border-zinc-200 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-1.5 border-b border-zinc-100 mb-1 flex items-center justify-between">
                      <span className="text-[11px] font-black text-zinc-500">
                        سياراتي المحفوظة:
                      </span>
                      <span className="text-[10px] font-extrabold text-emerald-600">
                        توافق تلقائي
                      </span>
                    </div>

                    <div className="space-y-1 max-h-60 overflow-y-auto">
                      {vehiclesList.map((veh) => {
                        const selected = veh.id === activeVehicle.id;
                        return (
                          <button
                            key={veh.id}
                            type="button"
                            onClick={() => handleSelectVehicle(veh.id)}
                            className={`w-full text-right px-3 py-2 rounded-xl transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                              selected
                                ? 'bg-red-50 text-[#DC2626]'
                                : 'hover:bg-zinc-50 text-zinc-700'
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="block text-xs font-black truncate">
                                {veh.label}
                              </span>
                              <span className="block text-[10.5px] font-bold text-zinc-400 truncate">
                                {veh.engine}
                              </span>
                            </div>
                            {selected && (
                              <Check className="w-4 h-4 text-[#DC2626] shrink-0 stroke-[2.5]" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <Link
                      href="/client/myCars"
                      className="mt-1.5 pt-2 border-t border-zinc-100 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-zinc-50 hover:bg-red-50 text-[11.5px] font-black text-[#DC2626] transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إدارة سياراتي وإضافة سيارة</span>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* زر السلة */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="سلة المشتريات"
              className="relative h-10 lg:h-[42px] px-3 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-white flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 shadow-sm"
            >
              <ShoppingCart className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              <span className="w-5 h-5 rounded-full bg-[#DC2626] text-white font-black text-[10.5px] flex items-center justify-center">
                {cartCount}
              </span>
            </button>

            {/* قائمة حساب العميل */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setIsProfileOpen((p) => !p)}
                className="h-10 lg:h-[42px] pl-2.5 pr-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 flex items-center gap-2 text-[#18181B] transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[#DC2626] text-white font-black text-xs flex items-center justify-center shrink-0">
                  {firstLetter}
                </div>
                <div className="hidden sm:block text-right max-w-[110px]">
                  <span className="block text-[12px] font-black text-[#18181B] truncate leading-none">
                    {user.full_name}
                  </span>
                  <span className="block text-[9.5px] font-bold text-zinc-500 mt-0.5 leading-none">
                    حسابي
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-500 hidden sm:block" />
              </button>

              {isProfileOpen && (
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="bg-[#18181B] text-white p-3.5">
                    <p className="text-[13.5px] font-black truncate">
                      {user.full_name}
                    </p>
                    <p
                      dir="ltr"
                      className="text-[11px] font-bold text-zinc-300 text-right mt-0.5"
                    >
                      {user.phone}
                    </p>
                  </div>

                  <div className="p-1.5 space-y-0.5 text-[12.5px] font-bold text-zinc-700">
                    <Link
                      href="/client/orders"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-zinc-50 hover:text-[#DC2626]"
                    >
                      <Package className="w-4 h-4 text-zinc-400" />
                      <span>طلباتي وتتبع الشحنات</span>
                    </Link>

                    <Link
                      href="/client/myCars"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-zinc-50 hover:text-[#DC2626]"
                    >
                      <Car className="w-4 h-4 text-zinc-400" />
                      <span>سياراتي المحفوظة</span>
                    </Link>

                    <Link
                      href="/cart"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-zinc-50 hover:text-[#DC2626]"
                    >
                      <ShoppingCart className="w-4 h-4 text-zinc-400" />
                      <span>سلة التسوق</span>
                    </Link>

                    <Link
                      href="/favorites"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-zinc-50 hover:text-[#DC2626]"
                    >
                      <Heart className="w-4 h-4 text-zinc-400" />
                      <span>القطع المفضلة</span>
                    </Link>

                    <Link
                      href="/account"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-zinc-50 hover:text-[#DC2626]"
                    >
                      <User className="w-4 h-4 text-zinc-400" />
                      <span>ملفي الشخصي والعناوين</span>
                    </Link>

                    <div className="my-1 border-t border-zinc-100" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 font-black transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>تسجيل الخروج</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* قائمة الجوال المنزلقة */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-zinc-200 px-4 pt-3.5 pb-6 space-y-4 shadow-xl animate-in fade-in slide-in-from-top-2 duration-200">
            {activeVehicle && (
              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-3 space-y-2">
                <span className="text-[11px] font-black text-zinc-700 flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-[#DC2626]" />
                  سيارتي النشطة للتوافق:
                </span>
                <select
                  aria-label="اختيار المركبة"
                  value={activeVehicle.id}
                  onChange={(e) => handleSelectVehicle(e.target.value)}
                  className="w-full h-10 rounded-xl bg-white border border-zinc-300 px-3 text-xs font-black text-[#18181B] outline-none"
                >
                  {vehiclesList.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label} ({v.engine})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isHashLink = link.href.startsWith('#');
                const active = isHashLink
                  ? (pathname === '/' || pathname === '/client') &&
                    activeSection === link.href
                  : pathname === link.href;

                return (
                  <Link
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleSectionNavigation(link.href, e)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-[14px] transition-colors ${
                      active
                        ? 'bg-red-50 text-[#DC2626] font-black border border-red-200'
                        : 'text-zinc-700 hover:bg-zinc-100 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#DC2626]" />
                      <span>{link.label}</span>
                    </div>
                    {link.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-[#DC2626] text-white text-[10.5px] font-black">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full h-11 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        )}
      </header>

      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
