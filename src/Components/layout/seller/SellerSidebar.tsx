'use client';

import React, { useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  ShoppingCart,
  Search,
  Warehouse,
  TrendingUp,
  Wallet,
  BarChart2,
  Store,
  Bell,
  Settings,
  ShieldCheck,
  LogOut,
  Award,
  X,
  LayoutGrid,
} from 'lucide-react';
import { useDialog } from '../../../Hooks/UseContext/useDialog';
import { MerchantStoreContextValue, StoreProvider } from '../../../Hooks/UseContext/useMerchantStore';
import {StoreDataContext} from '../../../Hooks/UseContext/useMerchantStore';
import { useToast } from '../../../Hooks/UseContext/useToast';
const SIDEBAR_LINKS = [
  { id: 'dashboard', label: 'الرئيسية', icon: Home, href: '/dashboard' },
  { id: 'orders', label: 'الطلبات', icon: ShoppingCart, href: '/orders' },
  {
    id: 'customer-requests',
    label: 'طلبات العملاء',
    icon: Search,
    href: '/Pricing_Requests',
  },
  { id: 'inventory', label: 'المخزون', icon: Warehouse, href: '/inventory' },
  { id: 'sales', label: 'المبيعات', icon: TrendingUp, href: '/sales' },
  { id: 'dues', label: 'المستحقات', icon: Wallet, href: '/dues' },
  {
    id: 'reports',
    label: 'الإدارة المالية',
    icon: BarChart2,
    href: '/finance',
  },
  { id: 'store', label: 'المتجر', icon: Store, href: '/profile' },
  {
    id: 'notifications',
    label: 'الإشعارات',
    icon: Bell,
    href: '/notifications',
    badge: 5,
  },
  { id: 'settings', label: 'الإعدادات', icon: Settings, href: '/settings' },
  {
    id: 'security',
    label: 'الأمان والحساب',
    icon: ShieldCheck,
    href: '/security',
  },
];

// أهم 4 وجهات سريعة للشريط السفلي في الهواتف
const MOBILE_BOTTOM_LINKS = [
  { id: 'dashboard', label: 'الرئيسية', icon: Home, href: '/dashboard' },
  { id: 'orders', label: 'الطلبات', icon: ShoppingCart, href: '/orders' },
  {
    id: 'customer-requests',
    label: 'التسعيرات',
    icon: Search,
    href: '/Pricing_Requests',
  },
  { id: 'inventory', label: 'المخزون', icon: Warehouse, href: '/inventory' },
];

interface SellerSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const SellerSidebar = ({ isOpen, onClose }: SellerSidebarProps) => {
  const pathname = usePathname();
  const dialog=useDialog();
  const toast=useToast()
  const {logout ,user,store}=useContext<MerchantStoreContextValue>(StoreDataContext)
  const [internalOpen, setInternalOpen] = useState(false);

  const drawerOpen = isOpen !== undefined ? isOpen : internalOpen;

  const closeDrawer = () => {
    if (onClose) onClose();
    setInternalOpen(false);
  };

  // الاستماع لزر القائمة من الشريط العلوي ومفتاح Escape
  useEffect(() => {
    const handleToggle = () => setInternalOpen((prev) => !prev);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('toggle-seller-sidebar', handleToggle);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('toggle-seller-sidebar', handleToggle);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // إغلاق القائمة تلقائياً عند تغيير الصفحة
  useEffect(() => {
    closeDrawer();
  }, [pathname]);

  const checkIsActive = (link: (typeof SIDEBAR_LINKS)[number]) =>
    pathname === link.href ||
    (pathname.startsWith('/seller') &&
      link.id === 'dashboard' &&
      pathname === '/seller/dashboard');

    const handleLogoutWithDialog = async () => {
  // إغلاق القائمة المنزلقة في الهاتف أولاً حتى تظهر النافذة بوضوح
  closeDrawer();

  const confirmed = await dialog.confirm({
    title: 'تأكيد تسجيل الخروج',
    message:
      'هل أنت متأكد من مغادرة لوحة تحكم المتجر؟ سيتم إنهاء جلستك الحالية لحماية بياناتك المالية والمخزنية.',
    badge: store.store_name || 'حساب التاجر',
    variant: 'danger',
    confirmText: 'نعم، تسجيل الخروج',
    cancelText: 'البقاء في اللوحة',
    onAsyncConfirm: async () => {
      await logout();
    },
  });
    
  if (confirmed) {
    toast.showHideToast("تمت عملية  تسجيل الخروج بنجاح")
  }
    }

  const renderSidebarContent = (showCloseButton: boolean) => (
    <div
      className="w-[270px] lg:w-[260px] bg-[#0A1128] flex flex-col h-full shrink-0 shadow-2xl overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] border-l border-white/5"
      dir="rtl"
    >
      {/* قسم الشعار */}
      <div className="h-20 sm:h-24 flex items-center justify-between lg:justify-center sticky top-0 bg-[#0A1128] z-10 px-5 pt-3 pb-2 border-b border-white/5 lg:border-none">
        <div className="flex items-center gap-3">
          <div className="text-right">
            <h1 className="text-[24px] sm:text-[28px] font-black text-white leading-none tracking-wider mb-1">
              غِـيَـار
            </h1>
            <p className="text-[9.5px] sm:text-[10px] font-black text-yellow-500 uppercase tracking-widest">
              Ghyar Auto Parts
            </p>
          </div>

          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-blue-500/30 flex items-center justify-center relative">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-dashed border-yellow-500 flex items-center justify-center bg-blue-900/20">
              <div className="w-5 sm:w-6 h-2.5 sm:h-3 bg-yellow-500 rounded-t-full mt-1" />
            </div>
            <div className="absolute top-1 right-2 w-1 h-1 bg-blue-400 rounded-full" />
            <div className="absolute bottom-1 left-2 w-1 h-1 bg-blue-400 rounded-full" />
            <div className="absolute top-1/2 -left-1 w-1 h-1 bg-yellow-400 rounded-full" />
            <div className="absolute top-1/2 -right-1 w-1 h-1 bg-yellow-400 rounded-full" />
          </div>
        </div>

        {showCloseButton && (
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="إغلاق القائمة"
            className="lg:hidden w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* قائمة الروابط */}
      <nav className="flex-1 py-3.5 px-3.5 sm:px-4 space-y-1">
        {SIDEBAR_LINKS.map((link) => {
          const isActive = checkIsActive(link);
          const Icon = link.icon;

          return (
            <Link
              key={link.id}
              href={link.href}
              className={`flex items-center justify-between px-4 py-2.5 sm:py-3 rounded-[11px] transition-all duration-200 group ${
                isActive
                  ? 'bg-green-400 text-[#0A1128] font-black shadow-lg shadow-yellow-500/10'
                  : 'text-white font-bold hover:bg-green-500/5 hover:text-green-500'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <Icon
                  className={`w-5 h-5 ${
                    isActive
                      ? 'text-[#0A1128]'
                      : 'text-slate-300 group-hover:text-green-500'
                  }`}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className="text-[13.5px] sm:text-[14px]">{link.label}</span>
              </div>
              {link.badge && (
                <span
                  className={`w-5 h-5 flex items-center justify-center rounded-full text-[11px] font-black ${
                    isActive
                      ? 'bg-[#0A1128] text-yellow-400'
                      : 'bg-red-500 text-white'
                  }`}
                >
                  {link.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* القسم السفلي: مستوى الثقة وتسجيل الخروج */}
      <div className="p-4 mt-auto sticky bottom-0 bg-[#0A1128] pt-2 border-t border-white/5 lg:border-none">
        {/* <div className="bg-[#111A3A] rounded-xl p-3.5 sm:p-4 mb-3 border border-white/5 shadow-inner">
          <div className="flex justify-between items-start mb-2.5">
            <div>
              <span className="block text-white font-bold text-[12.5px] mb-0.5">
                مستوى الثقة
              </span>
              <span className="block text-yellow-400 text-[13px] font-black">
                ممتاز
              </span>
            </div>
            <Award
              className="w-7 h-7 sm:w-8 sm:h-8 text-yellow-500 fill-yellow-500/20"
              strokeWidth={1.5}
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-[#0A1128] rounded-full overflow-hidden border border-white/5">
              <div className="h-full bg-gradient-to-l from-yellow-400 to-orange-500 w-[95%] rounded-full shadow-[0_0_8px_rgba(250,204,21,0.5)]" />
            </div>
            <span className="text-[12px] text-white font-black">95%</span>
          </div>
        </div> */}

        <button
        onClick={handleLogoutWithDialog}
          type="button"
          className="flex items-center justify-center bg-red-700 gap-2 px-4 py-2.5 sm:py-3 w-full text-white font-bold text-[13.5px] transition-colors rounded-xl border border-white/10 bg-[#111A3A] hover:bg-white/10 hover:border-white/20 cursor-pointer"
        >
          <span>تسجيل الخروج</span>
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. الشريط الجانبي الثابت في الحاسوب (>= 1024px) */}
      <aside className="hidden lg:block h-full shrink-0 z-20">
        {renderSidebarContent(false)}
      </aside>

      {/* 2. القائمة المنزلقة (Drawer) للهواتف والتابلت (< 1024px) */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[90] flex justify-start bg-slate-950/60 backdrop-blur-[2px] animate-in fade-in duration-200"
          dir="rtl"
          onClick={closeDrawer}
        >
          <div
            className="h-full animate-in slide-in-from-right duration-250"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* 3. شريط التنقل السفلي الثابت للهواتف والتابلت (< 1024px) */}
      <nav
        aria-label="التنقل السريع للتاجر"
        dir="rtl"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1.5 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-5 h-16">
          {MOBILE_BOTTOM_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.id === 'dashboard' && pathname === '/seller/dashboard');

            return (
              <Link
                key={item.id}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'text-[#0057FF]'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <div
                  className={`p-1 rounded-lg transition-colors ${
                    active ? 'bg-blue-50' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
                </div>
                <span className="text-[10px] font-black">{item.label}</span>
              </Link>
            );
          })}

          {/* زر المزيد لفتح القائمة الجانبية الكاملة */}
          <button
            type="button"
            onClick={() => setInternalOpen(true)}
            className={`flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              drawerOpen
                ? 'text-[#0057FF]'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div className="p-1 rounded-lg relative">
              <LayoutGrid className="w-5 h-5" />
              <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-red-500" />
            </div>
            <span className="text-[10px] font-black">المزيد</span>
          </button>
        </div>
      </nav>
    </>
  );
};