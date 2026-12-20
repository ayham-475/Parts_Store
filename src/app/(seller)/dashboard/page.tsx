'use client';

import React, { useContext, useEffect, useMemo, useState } from 'react';
import { PromoCard } from '../../../features/seller/dashboard/components/PromoCard';
import { StatCard } from '../../../features/seller/dashboard/components/StatCard';
import {
  RecentNotifications,
  DashboardNotificationItem,
} from '../../../features/seller/dashboard/components/RecentNotifications';
import { TopSellingProducts } from '../../../features/seller/dashboard/components/TopSellingProducts';
import { RecentOrders } from '../../../features/seller/dashboard/components/RecentOrders';
import {
  SalesLineChart,
  OrderStatusPieChart,
  SalesChartPoint,
  OrderStatusChartItem,
} from '../../../features/seller/DashboardCharts';
import {
  ShoppingBag,
  Package,
  Wallet,
  ChevronDown,
  ShoppingCart,
} from 'lucide-react';
import { FinanceService } from '../../../features/finance/services/finance.service';
import { StoreDataContext } from '../../../Hooks/UseContext/useMerchantStore';
import {
  orderService,
  EnrichedSellerOrder,
} from '../../../features/orders/services/order.service';
import {
  addProductService,
  InventoryAggregateResponse,
} from '../../../features/inventory/services/invontory.services';

function formatRelativeTime(isoDate?: string): string {
  if (!isoDate) return 'حديثاً';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `منذ ${mins} دقيقة`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `منذ ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  return `منذ ${days} يوم`;
}

export default function SellerDashboardPage() {
  const { store } = useContext(StoreDataContext);

  const [salesPeriod, setSalesPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [orders, setOrders] = useState<EnrichedSellerOrder[]>([]);
  const [inventories, setInventories] = useState<InventoryAggregateResponse[]>(
    []
  );

  // 1. جلب البيانات بالتوازي من جميع الخدمات مرة واحدة
  useEffect(() => {
    if (!store?.id) return;
    const currentStoreId = store.id;
    let isMounted = true;

    async function fetchDashboardData() {
      try {
        setIsLoading(true);
        const [financeRes, ordersRes, inventoriesRes] = await Promise.all([
          FinanceService.GetFinanceData(currentStoreId),
          orderService.getSellerOrders(currentStoreId),
          addProductService.GetInvontries(currentStoreId),
        ]);

        if (!isMounted) return;

        setWalletBalance(
          Number(financeRes?.wallet?.available_balance_yer ?? 0)
        );
        setOrders(Array.isArray(ordersRes) ? ordersRes : []);
        setInventories(Array.isArray(inventoriesRes) ? inventoriesRes : []);
      } catch (error) {
        console.error('خطأ أثناء جلب بيانات لوحة التحكم:', error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchDashboardData();
    return () => {
      isMounted = false;
    };
  }, [store?.id]);

  // 2. حساب المؤشرات الرئيسية (KPIs) ديناميكياً
  const dashboardStats = useMemo(() => {
    const activeProductsCount = inventories.filter(
      (i) => i.inventory?.is_active === true
    ).length;

    const completedOrders = orders.filter(
      (o) => o.vendor_status === 'delivered'
    );

    const totalSalesYer = completedOrders.reduce((sum, order) => {
      const amount = Number(
        (order as unknown as Record<string, unknown>).vendor_net_payout_yer ??
          order.sub_total_yer ??
          0
      );
      return sum + amount;
    }, 0);

    return {
      activeProductsCount,
      totalOrdersCount: orders.length,
      totalSalesYer,
    };
  }, [orders, inventories]);

  // 3. تجميع بيانات منحنى المبيعات حسب الفترة المختارة (7d / 30d / 90d)

  // 4. توزيع حالات الطلبات للمخطط الدائري ومفتاح الألوان
// تجميع بيانات منحنى المبيعات حسب الفترة المختارة
  const salesChartData = useMemo<SalesChartPoint[]>(() => {
    const daysCount =
      salesPeriod === '7d' ? 7 : salesPeriod === '30d' ? 30 : 90;
    const cutoffTime = Date.now() - daysCount * 24 * 60 * 60 * 1000;
    const dailyMap = new Map<string, { sales: number; ordersCount: number }>();

    orders.forEach((order) => {
      if (order.vendor_status === 'cancelled') return;
      const orderDate = new Date(order.created_at);
      if (Number.isNaN(orderDate.getTime()) || orderDate.getTime() < cutoffTime)
        return;

      const label = `${orderDate.getDate()}/${orderDate.getMonth() + 1}`;
      const raw = order as unknown as Record<string, unknown>;
      const amount = Number(
        raw.vendor_net_payout_yer ??
          raw.sub_total_yer ??
          raw.subtotal_yer ??
          0
      );

      const current = dailyMap.get(label) ?? { sales: 0, ordersCount: 0 };
      dailyMap.set(label, {
        sales: current.sales + amount,
        ordersCount: current.ordersCount + 1,
      });
    });

    return Array.from(dailyMap.entries()).map(([date, vals]) => ({
      date,
      sales: vals.sales,
      ordersCount: vals.ordersCount,
    }));
  }, [orders, salesPeriod]);

  // توزيع حالات الطلبات المطابق لقيم vendor_status في قاعدة البيانات
  const orderStatusBreakdown = useMemo(() => {
    const newCount = orders.filter(
      (o) => o.vendor_status === 'awaiting_payment' || o.vendor_status === 'shipped'
    ).length;
    const processingCount = orders.filter(
      (o) => o.vendor_status === 'preparing' || o.vendor_status === 'delivered'
    ).length;
    const readyCount = orders.filter(
      (o) => o.vendor_status === 'shipped'
    ).length;
    const completedCount = orders.filter(
      (o) => o.vendor_status === 'delivered'
    ).length;

    const chartData: OrderStatusChartItem[] = [
      { name: 'جديدة', value: newCount, color: '#3B82F6' },
      { name: 'قيد التجهيز', value: processingCount, color: '#F97316' },
      { name: 'جاهزة للتسليم', value: readyCount, color: '#10B981' },
      { name: 'مكتملة', value: completedCount, color: '#0F172A' },
    ];

    const legend = [
      { label: 'جديدة', value: newCount, color: 'bg-blue-600' },
      { label: 'قيد التجهيز', value: processingCount, color: 'bg-orange-500' },
      { label: 'جاهزة للتسليم', value: readyCount, color: 'bg-emerald-500' },
      { label: 'مكتملة', value: completedCount, color: 'bg-[#0F172A]' },
    ];

    return { chartData, legend };
  }, [orders]);
  // 5. اشتقاق الإشعارات الحية من الطلبات ونواقص المخزون
  const liveNotifications = useMemo<DashboardNotificationItem[]>(() => {
    const orderAlerts: DashboardNotificationItem[] = orders
      .slice(0, 4)
      .map((o) => {
        const orderNum = o.customerOrder?.order_number || `#${o.id}`;
        const isPending = o.vendor_status === 'delivered';
        return {
          id: `ord-${o.id}`,
          type: isPending ? 'new_order' : 'delivered_order',
          title: isPending
            ? `طلب شراء جديد رقم ${orderNum} بانتظار التأكيد`
            : `تم تحديث حالة الطلب ${orderNum}`,
          timeText: formatRelativeTime(o.created_at),
          isUnread: isPending,
          href: '/orders',
        };
      });

    const lowStockAlerts: DashboardNotificationItem[] = inventories
      .filter(
        (i) =>
          (i.inventory?.available_qty ?? 0) <=
          (i.inventory?.low_stock_alert ?? 5)
      )
      .slice(0, 2)
      .map((i) => ({
        id: `inv-${i.id}`,
        type: 'low_stock',
        title: `تنبيه مخزون: "${i.catalog?.name_ar}" وصل إلى ${i.inventory?.available_qty} قطع`,
        timeText: 'يحتاج إعادة طلب',
        isUnread: true,
        href: '/inventory',
      }));

    return [...lowStockAlerts, ...orderAlerts].slice(0, 6);
  }, [orders, inventories]);

  return (
    <div
      className="space-y-3.5 sm:space-y-4 max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-3 sm:pt-4 pb-24 lg:pb-8"
      dir="rtl"
    >
      {/* الصف العلوي: 4 بطاقات ديناميكية + بطاقة الترويج */}
      <div className="bg-white rounded-2xl sm:rounded-[24px] border border-slate-100 shadow-2xs p-2.5 sm:p-4 font-sans">
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-12 gap-2.5 sm:gap-3.5 items-stretch">
          <div className="xl:col-span-2">
            <StatCard
              title="الرصيد المتاح"
              value={isLoading ? '...' : walletBalance.toLocaleString()}
              unit="ريال يمني"
              bg="bg-[#FFF4E5]"
              icon={
                <Wallet
                  className="w-8 h-8 text-[#F97316]"
                  fill="currentColor"
                />
              }
              hasCoins={true}
            />
          </div>

          <div className="xl:col-span-2">
            <StatCard
              title="المنتجات النشطة"
              value={
                isLoading
                  ? '...'
                  : dashboardStats.activeProductsCount.toLocaleString()
              }
              unit="منتج"
              bg="bg-[#F5F3FF]"
              icon={
                <Package
                  className="w-8 h-8 text-[#A855F7]"
                  fill="currentColor"
                />
              }
            />
          </div>

          <div className="xl:col-span-2">
            <StatCard
              title="إجمالي الطلبات"
              value={
                isLoading
                  ? '...'
                  : dashboardStats.totalOrdersCount.toLocaleString()
              }
              unit="طلب"
              bg="bg-[#ECFDF5]"
              icon={
                <ShoppingCart
                  className="w-8 h-8 text-[#22C55E]"
                  fill="currentColor"
                />
              }
            />
          </div>

          <div className="xl:col-span-2">
            <StatCard
              title="المبيعات المكتملة"
              value={
                isLoading
                  ? '...'
                  : dashboardStats.totalSalesYer.toLocaleString()
              }
              unit="ريال يمني"
              bg="bg-[#EFF6FF]"
              icon={
                <ShoppingBag
                  className="w-8 h-8 text-[#3B82F6]"
                  fill="currentColor"
                />
              }
            />
          </div>

          <div className="col-span-2 md:col-span-4 xl:col-span-4">
            <PromoCard />
          </div>
        </div>
      </div>

      {/* الصف الأوسط: رسم المبيعات + حالة الطلبات + الإشعارات */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-3.5 sm:gap-4">
        {/* رسم المبيعات المساحي */}
        <div className="order-first xl:order-none md:col-span-2 xl:col-span-6 bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-2xs xl:h-[360px] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-[14px] sm:text-[15px] font-black text-[#0F172A]">
              مبيعات المتجر خلال الفترة
            </h3>

            <div className="relative">
              <select
                aria-label="الفترة الزمنية"
                value={salesPeriod}
                onChange={(e) =>
                  setSalesPeriod(e.target.value as '7d' | '30d' | '90d')
                }
                className="appearance-none pl-7 pr-3 py-1 rounded-xl border border-slate-200 text-[11px] font-extrabold text-slate-700 bg-slate-50 focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="7d">آخر 7 أيام</option>
                <option value="30d">آخر 30 يوم</option>
                <option value="90d">آخر 3 أشهر</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute left-2 top-2" />
            </div>
          </div>

         <div className="w-full min-w-0 pt-2">
  <SalesLineChart data={salesChartData} />
</div>
        </div>

        {/* حالة الطلبات (الرسم الدائري) */}
        <div className="md:col-span-1 xl:col-span-3 bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-2xs xl:h-[360px] flex flex-col">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-[14px] sm:text-[15px] font-black text-[#0F172A]">
              حالة الطلبات
            </h3>
            <span className="text-[11px] font-extrabold text-slate-500 bg-slate-50 px-2.5 py-0.5 rounded-full">
              {dashboardStats.totalOrdersCount} طلب
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <OrderStatusPieChart
              data={orderStatusBreakdown.chartData}
              totalOrders={dashboardStats.totalOrdersCount}
            />

            <div className="mt-2 grid grid-cols-2 md:grid-cols-1 gap-2 px-1">
              {orderStatusBreakdown.legend.map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center text-[11px] font-black text-slate-700 bg-slate-50 md:bg-transparent px-2.5 py-1.5 md:p-0 rounded-lg"
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${item.color}`} />
                    <span>{item.label}</span>
                  </div>
                  <span dir="ltr">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* أحدث الإشعارات الديناميكية */}
        <div className="md:col-span-1 xl:col-span-3">
          <RecentNotifications notifications={liveNotifications} />
        </div>
      </div>

      {/* الصف السفلي: أحدث الطلبات + أكثر المنتجات مبيعاً */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
        <RecentOrders orders={orders} />
        <TopSellingProducts />
      </div>
    </div>
  );
}