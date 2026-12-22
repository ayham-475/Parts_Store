'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  ShoppingCart,
  Package,
  Warehouse,
  Wallet,
  Users,
  Settings,
  ChevronDown,
  LogOut,
  X,
  LayoutGrid,
  Bell,
  ShieldCheck,
  Car,
  Tag,
  RotateCcw,
  CreditCard,
  TrendingUp,
  AlertTriangle,
  BarChart2,
  Store,
  UserCheck,
  PlusCircle,
  ClipboardList,
  Wrench,
  Search,
  type LucideIcon,
} from 'lucide-react';
import { useDialog } from '../../../Hooks/UseContext/useDialog';
import { useToast } from '../../../Hooks/UseContext/useToast';
import { useAuthSession } from '../../../Hooks/UseContext/useAuthSession';

// ==========================================
// 1. أنواع وهيكلة الأقسام الرئيسية والفرعية
// ==========================================
interface SubNavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
}

interface MainNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string; // للروابط المباشرة (مثل الرئيسية)
  badge?: number;
  children?: SubNavItem[]; // الأجزاء الفرعية المخفية حتى الضغط
}

const ADMIN_NAV_SECTIONS: MainNavItem[] = [
  {
    id: 'dashboard',
    label: 'الرئيسية',
    icon: Home,
    href: '/dashboard',
  },
  {
    id: 'orders-group',
    label: 'الطلبات والمبيعات',
    icon: ShoppingCart,
    children: [
      {
        id: 'orders',
        label: 'إدارة الطلبات',
        href: '/dashboard/orders',
        icon: ClipboardList,
      },
      {
        id: 'manual-sale',
        label: 'طلب يدوي / نقطة بيع',
        href: '/dashboard/sales',
        icon: PlusCircle,
      },
      {
        id: 'returns',
        label: 'المرتجعات والضمان',
        href: '/dashboard/returns',
        icon: RotateCcw,
      },
    ],
  },
  {
    id: 'catalog-group',
    label: 'الكتالوج والمركبات',
    icon: Package,
    children: [
      {
        id: 'products',
        label: 'المنتجات وأرقام القطع',
        href: '/dashboard/products',
        icon: Package,
      },
      {
        id: 'categories',
        label: 'التصنيفات والماركات',
        href: '/dashboard/categories',
        icon: Tag,
      },
      {
        id: 'vehicles',
        label: 'المركبات والتوافق',
        href: '/dashboard/vehicles',
        icon: Car,
      },
    ],
  },
  {
    id: 'inventory-group',
    label: 'المخزون والمستودع',
    icon: Warehouse,
    children: [
      {
        id: 'inventory-stock',
        label: 'الكميات والأرصدة',
        href: '/dashboard/inventory',
        icon: Warehouse,
      },
      {
        id: 'inventory-movements',
        label: 'حركات المخزون والجرد',
        href: '/dashboard/inventory/movements',
        icon: TrendingUp,
      },
      {
        id: 'inventory-low',
        label: 'تنبيهات النواقص',
        href: '/dashboard/inventory/low-stock',
        icon: AlertTriangle,
      },
    ],
  },
  {
    id: 'finance-group',
    label: 'المالية والتقارير',
    icon: Wallet,
    children: [
      {
        id: 'payments',
        label: 'المدفوعات والتحويلات',
        href: '/dashboard/payments',
        icon: CreditCard,
      },
      {
        id: 'reports',
        label: 'التقارير ومؤشرات الأداء',
        href: '/dashboard/finance',
        icon: BarChart2,
      },
    ],
  },
  {
    id: 'people-group',
    label: 'العملاء والفريق',
    icon: Users,
    children: [
      {
        id: 'customers',
        label: 'قائمة العملاء',
        href: '/dashboard/customers',
        icon: Users,
      },
      {
        id: 'staff',
        label: 'الموظفون والصلاحيات',
        href: '/dashboard/staff',
        icon: UserCheck,
      },
    ],
  },
  {
    id: 'system-group',
    label: 'المتجر والنظام',
    icon: Settings,
    badge: 5,
    children: [
      {
        id: 'store-settings',
        label: 'إعدادات المتجر',
        href: '/dashboard/settings',
        icon: Store,
      },
      {
        id: 'notifications',
        label: 'الإشعارات',
        href: '/dashboard/notifications',
        icon: Bell,
        badge: 5,
      },
      {
        id: 'security',
        label: 'الأمان والحساب',
        href: '/dashboard/security',
        icon: ShieldCheck,
      },
    ],
  },
];

// أهم 4 اختصارات للشريط السفلي في الهواتف
const MOBILE_BOTTOM_LINKS = [
  { id: 'dashboard', label: 'الرئيسية', icon: Home, href: '/dashboard' },
  { id: 'orders', label: 'الطلبات', icon: ShoppingCart, href: '/dashboard/orders' },
  { id: 'products', label: 'المنتجات', icon: Package, href: '/dashboard/products' },
  { id: 'inventory', label: 'المخزون', icon: Warehouse, href: '/dashboard/inventory' },
];

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  /** رابط صورة افتراضية للمدير في حال لم تُرسل من الباك إند بعد */
  defaultAvatarUrl?: string;
}

export const AdminSidebar = ({
  isOpen,
  onClose,
  defaultAvatarUrl = '/images/admin-avatar.png',
}: AdminSidebarProps) => {
  const pathname = usePathname();
  const dialog = useDialog();
  const toast = useToast();
  const { user, clearAuthSession } = useAuthSession();

  const [internalOpen, setInternalOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [avatarFailed, setAvatarFailed] = useState(false);

  const drawerOpen = isOpen !== undefined ? isOpen : internalOpen;

  // استخراج صورة المدير بأمان من بيانات المستخدم القادمة من Django أو الصورة الافتراضية
  const userWithAvatar = user as
    | (typeof user & {
        avatar?: string | null;
        avatar_url?: string | null;
        image?: string | null;
        profile_image?: string | null;
      })
    | null;

  const managerAvatar =
    userWithAvatar?.avatar ||
    userWithAvatar?.avatar_url ||
    userWithAvatar?.image ||
    userWithAvatar?.profile_image ||
    defaultAvatarUrl;

  const managerName = user?.full_name || user?.username || 'مدير المتجر';
  const managerRoleLabel = user?.is_superuser ? 'المدير العام' : 'موظف إدارة';

  // إعادة ضبط حالة خطأ الصورة عند تغيّر رابطها
  useEffect(() => {
    setAvatarFailed(false);
  }, [managerAvatar]);

  const closeDrawer = () => {
    if (onClose) onClose();
    setInternalOpen(false);
  };

  // فحص هل المسار نشط حالياً
  const isPathActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // فتح القسم الرئيسي تلقائياً إذا كان المستخدم داخل أحد مساراته الفرعية
  useEffect(() => {
    const activeGroup = ADMIN_NAV_SECTIONS.find((section) =>
      section.children?.some((child) => isPathActive(child.href))
    );
    if (activeGroup) {
      setOpenGroups((prev) => ({ ...prev, [activeGroup.id]: true }));
    }
    closeDrawer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // الاستماع لزر القائمة من الشريط العلوي ومفتاح Escape
  useEffect(() => {
    const handleToggle = () => setInternalOpen((prev) => !prev);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };

    window.addEventListener('toggle-admin-sidebar', handleToggle);
    window.addEventListener('toggle-seller-sidebar', handleToggle);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('toggle-admin-sidebar', handleToggle);
      window.removeEventListener('toggle-seller-sidebar', handleToggle);
      window.removeEventListener('keydown', handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // تصفية الأقسام والعناصر الفرعية عند البحث في القائمة
  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ADMIN_NAV_SECTIONS;

    return ADMIN_NAV_SECTIONS.reduce<MainNavItem[]>((acc, section) => {
      const matchesMain = section.label.toLowerCase().includes(q);
      const matchingChildren = section.children?.filter((child) =>
        child.label.toLowerCase().includes(q)
      );

      if (matchesMain) {
        acc.push(section);
      } else if (matchingChildren && matchingChildren.length > 0) {
        acc.push({ ...section, children: matchingChildren });
      }
      return acc;
    }, []);
  }, [searchQuery]);

  // فتح أو إغلاق قسم رئيسي عند الضغط عليه
  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const handleLogoutWithDialog = async () => {
    closeDrawer();

    const confirmed = await dialog.confirm({
      title: 'تأكيد تسجيل الخروج',
      message:
        'هل أنت متأكد من مغادرة لوحة إدارة المتجر؟ سيتم إنهاء جلستك الحالية لحماية بيانات المتجر والمخزون.',
      badge: managerName,
      variant: 'danger',
      confirmText: 'نعم، تسجيل الخروج',
      cancelText: 'البقاء في اللوحة',
      onAsyncConfirm: async () => {
        await clearAuthSession();
      },
    });

    if (confirmed) {
      toast.showHideToast('تم تسجيل الخروج بنجاح');
    }
  };

  const renderSidebarContent = (showCloseButton: boolean) => (
    <div
      className="w-[280px] lg:w-[272px] bg-gradient-to-b from-white via-[#FCFEFD] to-[#F4F9F6] flex flex-col h-full shrink-0 border-l border-[#E2EBE6] shadow-[0_0_25px_rgba(15,109,86,0.06)] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      dir="rtl"
    >
      {/* 1. قسم الشعار */}
      <div className="px-4 pt-5 pb-3.5 sticky top-0 bg-white/95 backdrop-blur-md z-10 border-b border-[#EBF2EE]">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#127A60] to-[#0B5341] flex items-center justify-center shadow-md shadow-[#0F6D56]/25 ring-1 ring-[#0F6D56]/15">
              <Wrench className="w-5 h-5 text-white" strokeWidth={2.2} />
            </div>

            <div className="text-right">
              <h1 className="text-[20px] font-black text-[#0F172A] leading-tight tracking-wide">
                غِـيَـار
              </h1>
              <p className="text-[10.5px] font-bold text-[#0F6D56] tracking-wide">
                لوحة إدارة المتجر
              </p>
            </div>
          </div>

          {showCloseButton && (
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="إغلاق القائمة"
              className="lg:hidden w-9 h-9 rounded-xl bg-[#F1F6F3] hover:bg-[#E2EFE8] text-slate-600 hover:text-[#0F6D56] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* حقل البحث السريع في القائمة */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في الأقسام..."
            className="w-full pr-9 pl-8 py-2 rounded-xl bg-[#F4F8F6] border border-[#E2ECE7] text-[12.5px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#127A60] focus:ring-2 focus:ring-[#127A60]/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="مسح البحث"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. قائمة الأقسام الرئيسية والفرعية */}
      <nav
        className="flex-1 py-3.5 px-3 space-y-1.5"
        aria-label="قائمة إدارة المتجر"
      >
        {filteredSections.length === 0 ? (
          <div className="text-center py-8 px-4 text-[12.5px] text-slate-400 font-medium">
            لا توجد نتائج مطابقة للبحث
          </div>
        ) : (
          filteredSections.map((section) => {
            const Icon = section.icon;

            // حالة أ: رابط مباشر بدون قائمة فرعية (مثل الرئيسية)
            if (section.href && !section.children) {
              const isActive = isPathActive(section.href);
              return (
                <Link
                  key={section.id}
                  href={section.href}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-l from-[#127A60] to-[#0C5A47] text-white font-bold shadow-md shadow-[#0F6D56]/25'
                      : 'text-slate-700 font-semibold hover:bg-[#EDF7F3] hover:text-[#0C5A47]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-[19px] h-[19px] transition-colors duration-200 ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 group-hover:text-[#0F6D56]'
                      }`}
                      strokeWidth={isActive ? 2.4 : 2}
                    />
                    <span className="text-[13.5px]">{section.label}</span>
                  </div>
                </Link>
              );
            }

            // حالة ب: قسم رئيسي يحتوي على أجزاء فرعية مخفية تفتح عند الضغط
            const isSearching = Boolean(searchQuery.trim());
            const isGroupOpen = isSearching || Boolean(openGroups[section.id]);
            const hasActiveChild = Boolean(
              section.children?.some((child) => isPathActive(child.href))
            );

            return (
              <div key={section.id} className="space-y-1">
                {/* زر القسم الرئيسي */}
                <button
                  type="button"
                  onClick={() => toggleGroup(section.id)}
                  aria-expanded={isGroupOpen}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-200 group cursor-pointer ${
                    hasActiveChild
                      ? 'bg-[#E8F5EF] text-[#0B5341] font-bold border border-[#C7E4D8]'
                      : isGroupOpen
                      ? 'bg-[#F3F8F6] text-[#0F172A] font-bold border border-[#DFEBE5]'
                      : 'text-slate-700 font-semibold border border-transparent hover:bg-[#EDF7F3] hover:text-[#0C5A47]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-[19px] h-[19px] transition-colors duration-200 ${
                        hasActiveChild || isGroupOpen
                          ? 'text-[#0F6D56]'
                          : 'text-slate-400 group-hover:text-[#0F6D56]'
                      }`}
                      strokeWidth={hasActiveChild ? 2.3 : 2}
                    />
                    <span className="text-[13.5px]">{section.label}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {section.badge && !isGroupOpen && (
                      <span className="min-w-5 h-5 px-1.5 flex items-center justify-center rounded-full text-[10.5px] font-black bg-[#E5F4ED] text-[#0D624D] border border-[#BFE0D2]">
                        {section.badge}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-300 ${
                        isGroupOpen
                          ? 'rotate-180 text-[#0F6D56]'
                          : 'text-slate-400 group-hover:text-[#0F6D56]'
                      }`}
                    />
                  </div>
                </button>

                {/* القائمة الفرعية (مخفية وتظهر بحركة ناعمة عند الضغط) */}
                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isGroupOpen
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="mr-5 pr-3 py-1 space-y-0.5 border-r-2 border-[#D4E8DF]">
                      {section.children?.map((child) => {
                        const ChildIcon = child.icon;
                        const isChildActive = isPathActive(child.href);

                        return (
                          <Link
                            key={child.id}
                            href={child.href}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-[12.5px] transition-all duration-200 group ${
                              isChildActive
                                ? 'bg-[#E5F4ED] text-[#0B5341] font-bold shadow-[inset_0_0_0_1px_rgba(15,109,86,0.14)]'
                                : 'text-slate-600 font-medium hover:bg-[#EFF8F4] hover:text-[#0C5A47] hover:-translate-x-1'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`w-1.5 h-1.5 rounded-full transition-all duration-200 ${
                                  isChildActive
                                    ? 'bg-[#0F6D56] scale-125 shadow-[0_0_6px_rgba(15,109,86,0.55)]'
                                    : 'bg-slate-300 group-hover:bg-[#127A60]'
                                }`}
                              />
                              <ChildIcon
                                className={`w-4 h-4 transition-colors duration-200 ${
                                  isChildActive
                                    ? 'text-[#0F6D56]'
                                    : 'text-slate-400 group-hover:text-[#0F6D56]'
                                }`}
                                strokeWidth={2}
                              />
                              <span>{child.label}</span>
                            </div>

                            {child.badge && (
                              <span className="min-w-5 h-5 px-1.5 flex items-center justify-center rounded-full text-[10px] font-black bg-amber-50 text-amber-700 border border-amber-200">
                                {child.badge}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </nav>

      {/* 3. القسم السفلي: بطاقة المدير بصورته الشخصية + تسجيل الخروج */}
      <div className="p-3.5 mt-auto sticky bottom-0 bg-white/95 backdrop-blur-md border-t border-[#E6EFEA] space-y-2.5">
      <button
          onClick={handleLogoutWithDialog}
          type="button"
          className="flex items-center justify-center gap-2 px-4 py-2.5 w-full rounded-xl text-[13px] font-bold text-slate-600 bg-white border border-slate-200/90 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all duration-200 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج</span>
        </button>
        <Link
          href="/dashboard/security"
          className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F4F9F6] hover:bg-[#E9F4EE] border border-[#DCEAE3] transition-all duration-200 group"
        >
          {/* صورة المدير مع مؤشر التواجد */}
          <div className="relative shrink-0">
            {managerAvatar && !avatarFailed ? (
              <img
                src={managerAvatar}
                alt={managerName}
                onError={() => setAvatarFailed(true)}
                className="w-11 h-11 rounded-full object-cover ring-2 ring-[#127A60]/25 group-hover:ring-[#127A60]/60 transition-all shadow-sm bg-white"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#127A60] to-[#0B5341] text-white flex items-center justify-center text-[15px] font-black ring-2 ring-[#127A60]/20 shadow-sm">
                {managerName.charAt(0).toUpperCase()}
              </div>
            )}
            <span
              title="متصل الآن"
              className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-[#0F172A] group-hover:text-[#0B5341] truncate transition-colors">
              {managerName}
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E1F3EB] text-[#0D624D]">
                {managerRoleLabel}
              </span>
            </div>
          </div>
        </Link>

        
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
          className="lg:hidden fixed inset-0 z-[90] flex justify-start bg-slate-950/45 backdrop-blur-[2px] animate-in fade-in duration-200"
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
        aria-label="التنقل السريع للإدارة"
        dir="rtl"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2ECE7] px-1.5 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,109,86,0.06)]"
      >
        <div className="grid grid-cols-5 h-16">
          {MOBILE_BOTTOM_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isPathActive(item.href);

            return (
              <Link
                key={item.id}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'text-[#0F6D56]'
                    : 'text-slate-500 hover:text-[#0C5A47]'
                }`}
              >
                <div
                  className={`p-1.5 rounded-xl transition-colors ${
                    active ? 'bg-[#E8F5EF]' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 2} />
                </div>
                <span className="text-[10px] font-bold">{item.label}</span>
              </Link>
            );
          })}

          {/* زر المزيد لفتح القائمة الجانبية الكاملة */}
          <button
            type="button"
            onClick={() => setInternalOpen(true)}
            className={`flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              drawerOpen
                ? 'text-[#0F6D56]'
                : 'text-slate-500 hover:text-[#0C5A47]'
            }`}
          >
            <div className="p-1.5 rounded-xl relative">
              <LayoutGrid className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#127A60]" />
            </div>
            <span className="text-[10px] font-bold">المزيد</span>
          </button>
        </div>
      </nav>
    </>
  );
};

// إبقاء الاسم القديم كاسم بديل حتى لا تنكسر الاستيرادات الحالية
export const SellerSidebar = AdminSidebar;