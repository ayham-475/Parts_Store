'use client';

import React from 'react';
import Link from 'next/link';
import {
  Search,
  Download,
  RotateCcw,
  Plus,
} from 'lucide-react';
import {
  DELIVERY_DRIVERS,
  type DeliveryMethod,
  type OrderPaymentStatus,
  type OrderStatus,
  type PaymentMethod,
} from '../ordersMockData';

export type OrderStatusTab = 'all' | OrderStatus;
export type FitmentFilter = 'all' | 'verified' | 'checking';
export type OrderSortKey = 'newest' | 'oldest' | 'amount_desc' | 'amount_asc';

interface OrdersFilterBarProps {
  activeTab: OrderStatusTab;
  onTabChange: (tab: OrderStatusTab) => void;
  tabCounts: Record<OrderStatusTab, number>;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  paymentStatusFilter: 'all' | OrderPaymentStatus;
  onPaymentStatusChange: (val: 'all' | OrderPaymentStatus) => void;
  paymentMethodFilter: 'all' | PaymentMethod;
  onPaymentMethodChange: (val: 'all' | PaymentMethod) => void;
  deliveryMethodFilter: 'all' | DeliveryMethod;
  onDeliveryMethodChange: (val: 'all' | DeliveryMethod) => void;
  fitmentFilter: FitmentFilter;
  onFitmentFilterChange: (val: FitmentFilter) => void;
  driverFilter: string;
  onDriverFilterChange: (val: string) => void;
  sortKey: OrderSortKey;
  onSortKeyChange: (val: OrderSortKey) => void;
  onExportCsv: () => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const ORDER_TABS: { key: OrderStatusTab; label: string }[] = [
  { key: 'all', label: 'الكل' },
  { key: 'pending', label: 'معلق' },
  { key: 'confirmed', label: 'مؤكد' },
  { key: 'processing', label: 'قيد التجهيز' },
  { key: 'ready_to_ship', label: 'جاهز للشحن' },
  { key: 'shipped', label: 'مشحون' },
  { key: 'delivered', label: 'مُسلّم' },
  { key: 'cancelled', label: 'ملغى' },
  { key: 'returned', label: 'مرتجع' },
];

export const OrdersFilterBar = ({
  activeTab,
  onTabChange,
  tabCounts,
  searchQuery,
  onSearchChange,
  paymentStatusFilter,
  onPaymentStatusChange,
  paymentMethodFilter,
  onPaymentMethodChange,
  deliveryMethodFilter,
  onDeliveryMethodChange,
  fitmentFilter,
  onFitmentFilterChange,
  driverFilter,
  onDriverFilterChange,
  sortKey,
  onSortKeyChange,
  onExportCsv,
  onResetFilters,
  hasActiveFilters,
}: OrdersFilterBarProps) => {
  return (
    <section
      aria-label="أدوات البحث وفلترة الطلبات"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-4 sm:p-5 space-y-4"
    >
      {/* الصف 1: تبويبات حالات الطلب القابلة للتمرير أفقياً */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {ORDER_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const count = tabCounts[tab.key] ?? 0;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onTabChange(tab.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-[#0F6D56] text-white border-[#0F6D56] shadow-sm shadow-[#0F6D56]/20'
                    : 'bg-[#F8FAFC] text-slate-600 border-slate-200/80 hover:bg-[#F4F8F6] hover:border-[#C7E4D8] hover:text-[#0F6D56]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`min-w-5 h-5 px-1.5 rounded-full text-[10.5px] font-black inline-flex items-center justify-center ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-500 border border-slate-200/70'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* أزرار سريعة */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-[#F4F8F6] hover:border-[#C7E4D8] hover:text-[#0F6D56] text-[12px] font-bold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>تصدير CSV</span>
          </button>

          <Link
            href="/dashboard/sales"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-l from-[#127A60] to-[#0C5A47] hover:from-[#148A6D] hover:to-[#0E6852] text-white text-[12px] font-bold shadow-sm shadow-[#0F6D56]/20 transition-all"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>طلب يدوي</span>
          </Link>
        </div>
      </div>

      {/* الصف 2: البحث + الفلاتر المتقدمة */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
        {/* البحث */}
        <div className="relative sm:col-span-2 lg:col-span-4">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="بحث برقم الطلب، اسم العميل، الهاتف، السيارة أو OEM..."
            className="w-full pr-10 pl-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12.5px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#127A60] focus:ring-2 focus:ring-[#127A60]/15 transition-all"
          />
        </div>

        {/* حالة الدفع */}
        <select
          value={paymentStatusFilter}
          onChange={(e) =>
            onPaymentStatusChange(e.target.value as 'all' | OrderPaymentStatus)
          }
          aria-label="تصفية حسب حالة الدفع"
          className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-semibold text-slate-700 focus:outline-none focus:border-[#127A60] focus:bg-white"
        >
          <option value="all">حالة الدفع: الكل</option>
          <option value="pending">بانتظار الدفع</option>
          <option value="paid">مدفوع</option>
          <option value="refunded">مسترد</option>
          <option value="failed">مرفوض / فشل</option>
        </select>

        {/* طريقة الدفع */}
        <select
          value={paymentMethodFilter}
          onChange={(e) =>
            onPaymentMethodChange(e.target.value as 'all' | PaymentMethod)
          }
          aria-label="تصفية حسب طريقة الدفع"
          className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-semibold text-slate-700 focus:outline-none focus:border-[#127A60] focus:bg-white"
        >
          <option value="all">طريقة الدفع: الكل</option>
          <option value="bank_transfer">تحويل بنكي</option>
          <option value="cash_on_delivery">عند الاستلام (COD)</option>
          <option value="cash">نقداً بالمحل</option>
          <option value="mobile_wallet">محفظة إلكترونية</option>
        </select>

        {/* الاستلام */}
        <select
          value={deliveryMethodFilter}
          onChange={(e) =>
            onDeliveryMethodChange(e.target.value as 'all' | DeliveryMethod)
          }
          aria-label="تصفية حسب نوع الاستلام"
          className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-semibold text-slate-700 focus:outline-none focus:border-[#127A60] focus:bg-white"
        >
          <option value="all">الاستلام: الكل</option>
          <option value="delivery">توصيل للمنزل</option>
          <option value="pickup">استلام من المحل</option>
        </select>

        {/* توافق القطعة */}
        <select
          value={fitmentFilter}
          onChange={(e) => onFitmentFilterChange(e.target.value as FitmentFilter)}
          aria-label="تصفية حسب توافق القطعة"
          className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-semibold text-slate-700 focus:outline-none focus:border-[#127A60] focus:bg-white"
        >
          <option value="all">التوافق: الكل</option>
          <option value="verified">تم التحقق</option>
          <option value="checking">قيد الفحص</option>
        </select>
      </div>

      {/* الصف 3: المندوب والفرز وإعادة التعيين */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={driverFilter}
            onChange={(e) => onDriverFilterChange(e.target.value)}
            aria-label="تصفية حسب مندوب التوصيل"
            className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-semibold text-slate-700 focus:outline-none focus:border-[#127A60] focus:bg-white"
          >
            <option value="all">مندوب التوصيل: الكل</option>
            <option value="unassigned">غير مُسند لمندوب</option>
            {DELIVERY_DRIVERS.map((drv) => (
              <option key={drv.id} value={drv.id}>
                {drv.name}
              </option>
            ))}
          </select>

          <select
            value={sortKey}
            onChange={(e) => onSortKeyChange(e.target.value as OrderSortKey)}
            aria-label="ترتيب الطلبات"
            className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-semibold text-slate-700 focus:outline-none focus:border-[#127A60] focus:bg-white"
          >
            <option value="newest">الترتيب: الأحدث أولاً</option>
            <option value="oldest">الترتيب: الأقدم أولاً</option>
            <option value="amount_desc">الأعلى مبلغاً</option>
            <option value="amount_asc">الأقل مبلغاً</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100/80 text-rose-600 text-[11.5px] font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>مسح الفلاتر</span>
          </button>
        )}
      </div>
    </section>
  );
};