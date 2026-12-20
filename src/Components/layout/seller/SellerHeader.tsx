'use client';

import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BadgeCheck,
  Bell,
  CalendarDays,
  ChevronLeft,
  ExternalLink,
  Menu,
  Power,
  Star,
} from 'lucide-react';
import { useAuthSession } from '../../../Hooks/UseContext/useAuthSession';
import { StoreDataContext } from '../../../Hooks/UseContext/useMerchantStore';
import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';

interface SellerHeaderProps {
  onMenuClick?: () => void;
}

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'نظرة عامة ومؤشرات الأداء',
  '/inventory': 'إدارة المخزون والمستودع',
  '/inventory/add_products': 'إضافة قطعة جديدة',
  '/orders': 'إدارة الطلبات الواردة',
  '/Pricing_Requests': 'طلبات التسعير (RFQ)',
  '/sales': 'تقارير المبيعات',
  '/finance': 'الإدارة المالية والمحفظة',
  '/dues': 'المستحقات والتسويات',
  '/notifications': 'الإشعارات والتنبيهات',
  '/profile': 'الملف التعريفي للمتجر',
  '/settings': 'إعدادات المتجر',
};

const STAFF_ROLE_AR: Record<string, string> = {
  owner: 'مالك المتجر',
  accountant: 'محاسب المتجر',
  warehouse_manager: 'أمين المستودع',
  picker: 'مُجهّز الطلبات',
};

export const SellerHeader = ({ onMenuClick }: SellerHeaderProps) => {
  const pathname = usePathname();
  const {
    user: sessionUser,
    store: sessionStore,
    staffRole,
    updateSessionStore,
  } = useAuthSession();
  const merchantCtx = useContext(StoreDataContext);

  const activeStore = sessionStore ?? merchantCtx?.store ?? null;
  const activeUser = sessionUser ?? merchantCtx?.user ?? null;

  const [isAcceptingOrders, setIsAcceptingOrders] = useState<boolean>(true);
  const [isTogglingStatus, setIsTogglingStatus] = useState<boolean>(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  // مزامنة حالة استقبال الطلبات وعدد التنبيهات غير المقروءة للمتجر
  const syncStoreHeaderState = useCallback(async () => {
    if (!activeStore?.id) return;
    const storeId = String(activeStore.id);

    try {
      const [storeRecord, subOrders, allInventories] = await Promise.all([
        apiRequest<{ delivery_offered?: boolean; is_accepting_orders?: boolean }>(
          `${API_ENDPOINTS.stores}/${encodeURIComponent(storeId)}`,
          { method: 'GET' }
        ).catch(() => null),
        apiRequest<any[]>(
          `${API_ENDPOINTS.vendorSubOrders}?store_id=${encodeURIComponent(storeId)}`,
          { method: 'GET' }
        ).catch(() => []),
        apiRequest<any[]>(API_ENDPOINTS.inventory, { method: 'GET' }).catch(
          () => []
        ),
      ]);

      if (storeRecord) {
        const accepting =
          typeof storeRecord.is_accepting_orders === 'boolean'
            ? storeRecord.is_accepting_orders
            : Boolean(storeRecord.delivery_offered ?? true);
        setIsAcceptingOrders(accepting);
      }

      const pendingOrdersCount = (
        Array.isArray(subOrders) ? subOrders : []
      ).filter(
        (o) =>
          o.vendor_status === 'preparing' ||
          o.vendor_status === 'awaiting_payment'
      ).length;

      const lowStockCount = (
        Array.isArray(allInventories) ? allInventories : []
      ).filter((item) => {
        if (String(item?.inventory?.store_id) !== storeId) return false;
        const avail = Number(item?.inventory?.available_qty ?? 0);
        const threshold = Number(item?.inventory?.low_stock_alert ?? 5);
        return item?.inventory?.is_active !== false && avail <= threshold;
      }).length;

      setUnreadCount(pendingOrdersCount + lowStockCount);
    } catch {
      // الحفاظ على استقرار الواجهة عند انقطاع الشبكة
    }
  }, [activeStore?.id]);

  useEffect(() => {
    syncStoreHeaderState();
  }, [syncStoreHeaderState]);

  // تبديل حالة المتجر الفورية (مفتوح لاستقبال الطلبات / مشغول مؤقتاً)
  const handleToggleStoreAvailability = async () => {
    if (!activeStore?.id || isTogglingStatus) return;
    const nextState = !isAcceptingOrders;
    setIsAcceptingOrders(nextState);
    setIsTogglingStatus(true);

    try {
      await apiRequest(
        `${API_ENDPOINTS.stores}/${encodeURIComponent(String(activeStore.id))}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            is_accepting_orders: nextState,
            updated_at: new Date().toISOString(),
          }),
        }
      );
      updateSessionStore?.({
        ...(activeStore as any),
        is_accepting_orders: nextState,
      });
    } catch {
      setIsAcceptingOrders(!nextState);
    } finally {
      setIsTogglingStatus(false);
    }
  };

  // عنوان الصفحة الحالية ديناميكياً
  const currentSectionTitle = useMemo(() => {
    if (!pathname) return 'نظرة عامة ومؤشرات الأداء';
    if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
    const matched = Object.keys(ROUTE_TITLES).find((key) =>
      pathname.startsWith(key)
    );
    return matched ? ROUTE_TITLES[matched] : 'لوحة إدارة المتجر';
  }, [pathname]);

  // تاريخ اليوم التشغيلي بالعربية
  const todayFormatted = useMemo(() => {
    return new Intl.DateTimeFormat('ar-YE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date());
  }, []);

  const handleOpenSidebar = () => {
    if (onMenuClick) {
      onMenuClick();
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('toggle-seller-sidebar'));
    }
  };

  const displayStoreName = activeStore?.store_name || 'المتجر';
  const displayOwnerName = activeUser?.full_name || 'مالك المتجر';
  const displayRoleLabel = STAFF_ROLE_AR[staffRole] || 'مالك المتجر';
  const trustScore = Number(activeStore?.trust_score ?? 5).toFixed(1);
  const storeLogoUrl = (activeStore as { logo_url?: string } | null)?.logo_url;
  const storeInitial = displayStoreName.trim().charAt(0).toUpperCase() || 'غ';
  const isNotificationsActive = pathname === '/notifications';
  const isProfileActive = pathname === '/profile';

  return (
    <header
      dir="rtl"
      className="h-[68px] sm:h-[72px] bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 shrink-0 sticky top-0 z-30 gap-3"
    >
      {/* ==================== 1. اليمين: زر القائمة للهاتف + مسار القسم الحالي ==================== */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={handleOpenSidebar}
          aria-label="فتح قائمة إدارة المتجر"
          className="lg:hidden w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900 transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1 text-[11px] font-semibold text-slate-400 mb-0.5">
            <span>إدارة المتجر</span>
            <ChevronLeft className="w-3 h-3" />
            <span className="text-slate-600">{displayStoreName}</span>
          </div>
          <h1 className="text-[15px] sm:text-[17px] font-black text-slate-900 truncate">
            {currentSectionTitle}
          </h1>
        </div>
      </div>

      {/* ==================== 2. الوسط: شريط الحالة التشغيلية للمتجر ==================== */}
      <div className="hidden md:flex items-center bg-slate-50 border border-slate-200/90 rounded-2xl p-1 gap-1">
        {/* مفتاح تبديل استقبال الطلبات الفوري */}
        <button
          type="button"
          onClick={handleToggleStoreAvailability}
          disabled={isTogglingStatus}
          title="اضغط لتبديل حالة استقبال الطلبات في المتجر"
          className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
            isAcceptingOrders
              ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/80'
              : 'bg-slate-200/80 text-slate-700'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isAcceptingOrders ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          <span>
            {isAcceptingOrders ? 'مفتوح للطلبات' : 'مشغول مؤقتاً'}
          </span>
          <Power
            className={`w-3.5 h-3.5 ${
              isAcceptingOrders ? 'text-emerald-600' : 'text-amber-600'
            }`}
          />
        </button>

        <div className="w-px h-5 bg-slate-200 mx-0.5" />

        {/* تقييم وتوثيق المتجر */}
        <div className="h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
          <Star className="w-3.5 h-3.5 text-slate-800 fill-slate-800" />
          <span>{trustScore}</span>
          {activeStore?.is_store_verified && (
            <span className="inline-flex items-center gap-0.5 text-[11px] text-[#2563EB] mr-1">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>موثّق</span>
            </span>
          )}
        </div>

        <div className="w-px h-5 bg-slate-200 mx-0.5 hidden xl:block" />

        {/* التاريخ التشغيلي اليومي */}
        <div className="hidden xl:flex h-9 px-3 rounded-xl items-center gap-1.5 text-xs font-semibold text-slate-500">
          <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
          <span>{todayFormatted}</span>
        </div>
      </div>

      {/* ==================== 3. اليسار: روابط مباشرة (بدون أي قوائم منسدلة) ==================== */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* رابط معاينة واجهة السوق */}
        <Link
          href="/"
          target="_blank"
          className="hidden xl:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
          <span>معاينة السوق</span>
        </Link>

        {/* رابط مباشر لصفحة الإشعارات (بدون قائمة منسدلة) */}
        <Link
          href="/notifications"
          aria-label="الإشعارات والتنبيهات"
          className={`relative w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
            isNotificationsActive
              ? 'bg-slate-900 border-slate-900 text-white'
              : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
          }`}
        >
          <Bell className="w-[18px] h-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#2563EB] border-2 border-white text-[10px] font-black text-white flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </Link>

        <div className="w-px h-6 bg-slate-200 hidden sm:block" />

        {/* رابط مباشر لصفحة بروفايل المتجر (بدون قائمة منسدلة) */}
        <Link
          href="/profile"
          className={`flex items-center gap-2.5 p-1 pr-2.5 rounded-xl border transition-colors ${
            isProfileActive
              ? 'bg-slate-100 border-slate-300'
              : 'bg-white hover:bg-slate-50 border-transparent hover:border-slate-200'
          }`}
        >
          <div className="text-right hidden md:block">
            <div className="flex items-center gap-1 justify-end">
              <p className="text-[13px] font-black text-slate-900 leading-none">
                {displayStoreName}
              </p>
              {activeStore?.is_store_verified && (
                <BadgeCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              )}
            </div>
            <p className="text-[11px] font-medium text-slate-500 mt-1">
              {displayOwnerName} • {displayRoleLabel}
            </p>
          </div>

          <div className="relative shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-black overflow-hidden border border-slate-200">
              {storeLogoUrl ? (
                <img
                  src={storeLogoUrl}
                  alt={displayStoreName}
                  className="w-full h-full object-cover"
                />
              ) : (
                storeInitial
              )}
            </div>
            <span
              className={`absolute -bottom-0.5 -left-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                isAcceptingOrders ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
          </div>
        </Link>
      </div>
    </header>
  );
};