'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingCart,
  Home,
  ChevronDown,
  Package,
  FileText,
  Heart,
  User,
  Building2,
  LogOut,
  Menu,
  X,
  Check,
  Plus,
  LayoutDashboard,
  ShieldCheck,
  Search,
  LayoutGrid,
  Sparkles,
  Store,
  RotateCcw,
} from 'lucide-react';
import CartModal from '../layout/CartModal';
import { useDialog } from '../../Hooks/UseContext/useDialog';
import { useToast } from '../../Hooks/UseContext/useToast';
import { useAuthSession } from '../../Hooks/UseContext/useAuthSession';
import { apiRequest } from '../../lib/api/client';
import { API_ENDPOINTS } from '../../lib/api/endpoints';
import { useLogicProduct_cart_Comonents } from '../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

export interface LoggedInBuyerUser {
  id: number | string;
  full_name: string;
  phone: string;
  email?: string | null;
  user_Role?: 'customer' | 'seller' | 'workshop' | 'admin';
  user_role?: 'customer' | 'seller' | 'workshop' | 'admin';
}

interface RoomOption {
  id: string;
  label: string;
  dims: string;
  tag?: string;
}

interface BuyerNavLinkItem {
  id: string;
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

const DEFAULT_CUSTOMER_ROOMS: RoomOption[] = [
  { id: 'room-1', label: 'صالة المعيشة الرئيسية', dims: '500 × 450 سم • مودرن' },
  { id: 'room-2', label: 'غرفة النوم الماستر', dims: '450 × 420 سم • نيو كلاسيك' },
];

const DEFAULT_PROJECT_SPACES: RoomOption[] = [
  {
    id: 'room-3',
    label: 'جناح الضيافة الملكي — فندق القصر',
    dims: '650 × 500 سم • عربي معاصر',
    tag: 'مشروع فندقي',
  },
  {
    id: 'proj-2',
    label: 'فيلا حدة السكنية (دور الضيافة)',
    dims: '700 × 520 سم • كلاسيك',
    tag: 'تصميم داخلي',
  },
];

interface BuyerHeaderProps {
  user: LoggedInBuyerUser;
}

export default function BuyerHeader({ user }: BuyerHeaderProps) {
  const pathname = usePathname();
  const { cartCount } = useLogicProduct_cart_Comonents();
  const router = useRouter();
  const dialog = useDialog();
  const { toast } = useToast();
  const { clearAuthSession } = useAuthSession();

  const role = user.user_Role || user.user_role || 'customer';
  const isWorkshop = role === 'workshop';
  const isSeller = role === 'seller';

  const defaultHomePath = isWorkshop ? '/workshop' : '/client';

  const [roomsList, setRoomsList] = useState<RoomOption[]>(
    isWorkshop ? DEFAULT_PROJECT_SPACES : DEFAULT_CUSTOMER_ROOMS
  );

  // جلب الغرف والمساحات المحفوظة للمستخدم من db.json
  useEffect(() => {
    let active = true;
    if (!user?.id) return;
    apiRequest<Array<Record<string, any>>>(
      `${API_ENDPOINTS.savedRooms}?user_id=${encodeURIComponent(String(user.id))}`
    )
      .then((rows) => {
        if (!active || !Array.isArray(rows) || rows.length === 0) return;
        const mapped: RoomOption[] = rows.map((r) => ({
          id: String(r.id),
          label: String(r.room_name || r.nickname || 'مساحة محفوظة'),
          dims: `${r.width_cm || 450} × ${r.length_cm || 400} سم${
            r.style ? ` • ${r.style}` : ''
          }`,
          tag: r.room_type === 'majlis' ? 'مجلس' : undefined,
        }));
        setRoomsList(mapped);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [user?.id]);

  const navLinks = useMemo<BuyerNavLinkItem[]>(
    () =>
      isWorkshop
        ? [
            { id: 'hero', href: '#hero', label: 'الرئيسية', icon: Search },
            {
              id: 'bulk-rfq',
              href: '#bulk-rfq',
              label: 'توريد مشاريع (RFQ)',
              icon: FileText,
            },
            {
              id: 'quotes',
              href: '#quotes',
              label: 'عروض المصانع',
              icon: ShieldCheck,
            },
            {
              id: 'products',
              href: '#products',
              label: 'كتالوج الجملة (B2B)',
              icon: Building2,
            },
            {
              id: 'stores',
              href: '#stores',
              label: 'المعارض والمصانع',
              icon: Store,
            },
            {
              id: 'reorders',
              href: '#reorders',
              label: 'إعادة الطلب',
              icon: RotateCcw,
            },
            {
              id: 'orders-page',
              href: '/client/orders',
              label: 'طلبات المشاريع',
              icon: Package,
            },
          ]
        : [
            { id: 'hero', href: '#hero', label: 'الرئيسية', icon: Search },
            {
              id: 'categories',
              href: '#categories',
              label: 'الأقسام والغرف',
              icon: LayoutGrid,
            },
            {
              id: 'products',
              href: '#products',
              label: 'تصفح الأثاث',
              icon: Home,
            },
            {
              id: 'kits',
              href: '#kits',
              label: 'باقات الغرف',
              icon: Sparkles,
            },
            {
              id: 'stores',
              href: '#stores',
              label: 'أفضل المعارض',
              icon: Store,
            },
            {
              id: 'rfq',
              href: '#rfq',
              label: 'تفصيل خاص',
              icon: FileText,
            },
            {
              id: 'orders-page',
              href: '/client/orders',
              label: 'طلباتي والتتبع',
              icon: Package,
            },
          ],
    [isWorkshop]
  );

  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    roomsList[0]?.id ?? ''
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

  const activeRoom =
    roomsList.find((v) => v.id === selectedRoomId) ?? roomsList[0];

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
          (window.innerWidth < 1024 ? 72 : 82);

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
        pathname === '/' || pathname === '/client' || pathname === '/workshop'
          ? pathname
          : defaultHomePath;

      if (href === '#rfq') {
        router.push('/rfq');
      } else {
        router.push(`${homeTarget}${href}`);
      }
    },
    [defaultHomePath, pathname, router]
  );

  useEffect(() => {
    const savedRoomId = localStorage.getItem('ghyar_active_vehicle_id');
    if (savedRoomId && roomsList.some((v) => v.id === savedRoomId)) {
      setSelectedRoomId(savedRoomId);
    } else if (roomsList[0]) {
      setSelectedRoomId(roomsList[0].id);
    }
  }, [roomsList]);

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
        (window.innerWidth < 1024 ? 72 : 82);
      const triggerPosition = window.scrollY + stickyHeaderHeight + 60;

      let currentMatchedHref = sectionLinks[0]?.href || '#hero';

      for (const link of sectionLinks) {
        const el = document.getElementById(link.id);
        if (!el) continue;
        if (triggerPosition >= el.offsetTop) {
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
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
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

  const handleSelectRoom = (roomId: string) => {
    setSelectedRoomId(roomId);
    localStorage.setItem('ghyar_active_vehicle_id', roomId);
    setIsGarageOpen(false);
    const chosen = roomsList.find((v) => v.id === roomId);
    if (chosen) {
      toast.info(
        `تم ضبط مطابقة المقاسات والطراز على: ${chosen.label}`,
        isWorkshop ? 'مساحة المشروع النشطة' : 'غرفي ومقاساتي'
      );
    }
  };

  const handleLogout = async () => {
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);

    const confirmed = await dialog.confirm({
      title: 'تسجيل الخروج',
      message: 'هل أنت متأكد من رغبتك في تسجيل الخروج من حسابك في منصة رُوَاق؟',
      badge: user.full_name,
      variant: 'danger',
      confirmText: 'نعم، تسجيل الخروج',
      cancelText: 'إلغاء',
    });

    if (!confirmed) return;

    toast.info('تم تسجيل الخروج بنجاح', 'إلى اللقاء');
    await clearAuthSession();
  };

  const firstLetter = (user.full_name || 'ر').trim().charAt(0);

  return (
    <>
      <header
        dir="rtl"
        className="w-full bg-[#0D1B2A]/95 backdrop-blur-md border-b border-[#1D3550] sticky top-0 z-50 shadow-lg shadow-slate-950/15"
      >
        <div
          ref={headerBarRef}
          className="max-w-[1360px] mx-auto px-3.5 sm:px-6 h-[68px] sm:h-[76px] lg:h-[82px] flex items-center justify-between gap-2 sm:gap-3"
        >
          {/* 1. اليمين: زر القائمة + شعار رُوَاق */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((p) => !p)}
              aria-label="القائمة"
              className="lg:hidden w-10 h-10 rounded-xl bg-[#13263B] hover:bg-[#19334F] border border-[#25476B] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-[#E5B85C]" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <Link
              href={defaultHomePath}
              className="flex items-center gap-2.5 group"
            >
              <div className="w-10 h-10 rounded-full p-[1.5px] bg-gradient-to-br from-[#FDE68A] via-[#C8922D] to-[#785012] shrink-0">
                <img
                  src="/furniture/brand-logo.svg"
                  alt="شعار رُوَاق"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <div className="flex flex-col text-right">
                <div className="flex items-center gap-2">
                  <span className="text-[20px] sm:text-[23px] font-black text-white leading-none tracking-tight">
                    رُوَاق
                  </span>
                  {isWorkshop && (
                    <span className="px-2 py-0.5 rounded-md bg-[#E5B85C] text-[#0D1B2A] text-[9.5px] font-black tracking-wide">
                      B2B مشاريع
                    </span>
                  )}
                </div>
                <span className="text-[8px] sm:text-[9px] font-extrabold text-[#E5B85C] tracking-[0.13em] mt-1 uppercase">
                  {isWorkshop ? 'RIWAQ CONTRACT PRO' : 'RIWAQ FURNITURE'}
                </span>
              </div>
            </Link>
          </div>

          {/* 2. الوسط: روابط التنقل */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-1.5 min-w-0">
            <nav aria-label="التنقل للمستخدم" className="flex items-center gap-1">
              {navLinks.map((link) => {
                const isHashLink = link.href.startsWith('#');
                const isActive = isHashLink
                  ? (pathname === '/' ||
                      pathname === '/client' ||
                      pathname === '/workshop') &&
                    activeSection === link.href
                  : pathname === link.href;

                return (
                  <Link
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleSectionNavigation(link.href, e)}
                    className={`relative px-2.5 xl:px-3.5 py-2 rounded-xl text-[12.5px] xl:text-[13.5px] flex items-center gap-1.5 transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-[#17304A] text-white font-black'
                        : 'text-slate-200 hover:text-white hover:bg-[#13263B]/80 font-bold'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 right-2.5 left-2.5 h-[3px] bg-[#E5B85C] rounded-t-full" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* 3. اليسار: منتقي الغرف + السلة + قائمة الحساب */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {isSeller && (
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex h-10 px-3.5 rounded-xl bg-[#E5B85C] hover:bg-[#D4A03E] text-[#0D1B2A] text-xs font-black items-center gap-1.5 shadow-sm transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>لوحة معرضي</span>
              </Link>
            )}

            {!isSeller && activeRoom && (
              <div ref={garageRef} className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setIsGarageOpen((p) => !p)}
                  className={`h-10 lg:h-[42px] px-3 rounded-xl border flex items-center gap-2 text-right transition-all cursor-pointer ${
                    isWorkshop
                      ? 'bg-[#14233C] border-[#E5B85C]/50 hover:border-[#E5B85C] text-white'
                      : 'bg-[#13263B] border-[#25476B] hover:border-[#E5B85C] text-white'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isWorkshop
                        ? 'bg-[#E5B85C] text-[#0D1B2A]'
                        : 'bg-[#C8922D]/25 text-[#E5B85C]'
                    }`}
                  >
                    <Home className="w-4 h-4" />
                  </div>
                  <div className="max-w-[135px] xl:max-w-[160px]">
                    <span className="block text-[9.5px] font-extrabold text-slate-300 leading-none">
                      {isWorkshop ? 'مساحة المشروع' : 'غرفتي النشطة'}
                    </span>
                    <span className="block text-[11.5px] font-black text-white truncate mt-0.5">
                      {activeRoom.label}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>

                {isGarageOpen && (
                  <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-1.5 border-b border-slate-100 mb-1 flex items-center justify-between">
                      <span className="text-[11px] font-black text-slate-500">
                        {isWorkshop
                          ? 'مساحات المشاريع قيد التأثيث:'
                          : 'غرف منزلي المحفوظة:'}
                      </span>
                      <span className="text-[10px] font-extrabold text-emerald-600">
                        تطابق المقاس
                      </span>
                    </div>

                    <div className="space-y-1 max-h-60 overflow-y-auto">
                      {roomsList.map((room) => {
                        const selected = room.id === activeRoom.id;
                        return (
                          <button
                            key={room.id}
                            type="button"
                            onClick={() => handleSelectRoom(room.id)}
                            className={`w-full text-right px-3 py-2 rounded-xl transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                              selected
                                ? 'bg-amber-50 text-[#9A6F26]'
                                : 'hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="block text-xs font-black truncate">
                                {room.label}
                              </span>
                              <span className="block text-[10.5px] font-bold text-slate-400 truncate">
                                {room.dims}
                              </span>
                            </div>
                            {selected && (
                              <Check className="w-4 h-4 text-[#C8922D] shrink-0 stroke-[2.5]" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <Link
                      href="/garage"
                      className="mt-1.5 pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-50 hover:bg-amber-50 text-[11.5px] font-black text-[#9A6F26] transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {isWorkshop
                          ? 'إضافة مساحة مشروع جديدة'
                          : 'إدارة غرفي ومقاساتي'}
                      </span>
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
              className="relative w-10 h-10 lg:w-[42px] lg:h-[42px] rounded-xl bg-[#13263B] hover:bg-[#19334F] border border-[#25476B] flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            >
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-slate-100" />
              <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-[#C8922D] text-[#0D1B2A] font-black text-[10.5px] flex items-center justify-center shadow">
                {cartCount}
              </span>
            </button>

            {/* قائمة الحساب */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setIsProfileOpen((p) => !p)}
                className="h-10 lg:h-[42px] pl-2.5 pr-2 rounded-xl bg-[#13263B] hover:bg-[#19334F] border border-[#25476B] flex items-center gap-2 text-white transition-colors cursor-pointer"
              >
                <div
                  className={`w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0 ${
                    isWorkshop
                      ? 'bg-[#E5B85C] text-[#0D1B2A]'
                      : 'bg-[#0F766E] text-white'
                  }`}
                >
                  {firstLetter}
                </div>
                <div className="hidden sm:block text-right max-w-[110px]">
                  <span className="block text-[12px] font-black text-white truncate leading-none">
                    {user.full_name}
                  </span>
                  <span className="block text-[9.5px] font-bold text-[#E5B85C] mt-0.5 leading-none">
                    {isWorkshop
                      ? 'حساب مشاريع (B2B)'
                      : isSeller
                      ? 'مالك معرض'
                      : 'عميل مسجل'}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {isProfileOpen && (
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="bg-[#0D1B2A] text-white p-3.5">
                    <div className="flex items-center gap-2">
                      <p className="text-[13.5px] font-black truncate">
                        {user.full_name}
                      </p>
                      {isWorkshop && (
                        <ShieldCheck className="w-4 h-4 text-[#E5B85C] shrink-0" />
                      )}
                    </div>
                    <p
                      dir="ltr"
                      className="text-[11px] font-bold text-slate-300 text-right mt-0.5"
                    >
                      {user.phone}
                    </p>
                  </div>

                  <div className="p-1.5 space-y-0.5 text-[12.5px] font-bold text-slate-700">
                    {isSeller && (
                      <Link
                        href="/dashboard"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-amber-50 text-amber-900 font-black hover:bg-amber-100"
                      >
                        <LayoutDashboard className="w-4 h-4 text-amber-600" />
                        <span>الانتقال إلى لوحة تحكم المعرض</span>
                      </Link>
                    )}

                    <Link
                      href="/client/orders"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 hover:text-[#9A6F26]"
                    >
                      <Package className="w-4 h-4 text-slate-400" />
                      <span>
                        {isWorkshop
                          ? 'طلبات المشاريع والفواتير'
                          : 'طلباتي وتتبع التوصيل'}
                      </span>
                    </Link>

                    <Link
                      href="/rfq"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 hover:text-[#9A6F26]"
                    >
                      <FileText className="w-4 h-4 text-slate-400" />
                      <span>طلبات التفصيل والتسعير</span>
                    </Link>

                    <Link
                      href="/garage"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 hover:text-[#9A6F26]"
                    >
                      <Home className="w-4 h-4 text-slate-400" />
                      <span>
                        {isWorkshop ? 'مساحات المشاريع' : 'غرفي ومقاساتي'}
                      </span>
                    </Link>

                    <Link
                      href="/favorites"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 hover:text-[#9A6F26]"
                    >
                      <Heart className="w-4 h-4 text-slate-400" />
                      <span>المفضلة</span>
                    </Link>

                    <Link
                      href="/account"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 hover:text-[#9A6F26]"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      <span>
                        {isWorkshop
                          ? 'بيانات المكتب والرقم الضريبي'
                          : 'ملفي الشخصي والعناوين'}
                      </span>
                    </Link>

                    <div className="my-1 border-t border-slate-100" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 font-black transition-colors cursor-pointer"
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

        {/* قائمة الهواتف والتابلت */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-[#102033] border-t border-[#1D3550] px-4 pt-3.5 pb-6 space-y-4 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
            {!isSeller && activeRoom && (
              <div className="bg-[#152B42] border border-[#C8922D]/30 rounded-2xl p-3 space-y-2">
                <span className="text-[11px] font-black text-[#E5B85C] flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5" />
                  {isWorkshop ? 'مساحة المشروع النشطة:' : 'غرفتي النشطة للمقاسات:'}
                </span>
                <select
                  aria-label="اختيار الغرفة"
                  value={activeRoom.id}
                  onChange={(e) => handleSelectRoom(e.target.value)}
                  className="w-full h-10 rounded-xl bg-[#0D1B2A] border border-[#25476B] px-3 text-xs font-black text-white outline-none"
                >
                  {roomsList.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label} ({v.dims})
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
                  ? (pathname === '/' ||
                      pathname === '/client' ||
                      pathname === '/workshop') &&
                    activeSection === link.href
                  : pathname === link.href;

                return (
                  <Link
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleSectionNavigation(link.href, e)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-[14px] transition-colors ${
                      active
                        ? 'bg-[#17304A] text-white font-black border border-[#C8922D]/40'
                        : 'text-slate-200 hover:bg-[#142940] font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#E5B85C]" />
                      <span>{link.label}</span>
                    </div>
                  </Link>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full h-11 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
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
