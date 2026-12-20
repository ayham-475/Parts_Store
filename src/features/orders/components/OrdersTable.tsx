'use client';

import React from 'react';
import Link from 'next/link';
import {
  PackageCheck,
  Send,
  Eye,
  MapPin,
  Clock,
  User,
  Truck,
  Store,
  PackageSearch,
  Phone,
} from 'lucide-react';
import { EnrichedSellerOrder } from '../services/order.service';

interface OrdersTableProps {
  orders: EnrichedSellerOrder[];
  totalOrdersCount?: number;
  onResetFilters?: () => void;
  onStatusChange?: (
    orderId: string | number,
    nextStatus: EnrichedSellerOrder['vendor_status']
  ) => void;
}

const STATUS_STYLES: Record<string, string> = {
  awaiting_payment: 'bg-amber-50 text-amber-700 border-amber-200',
  preparing: 'bg-blue-50 text-blue-700 border-blue-200',
  shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const STATUS_LABELS: Record<string, string> = {
  awaiting_payment: 'بانتظار الدفع',
  preparing: 'قيد التجهيز',
  shipped: 'تم الشحن',
  delivered: 'مكتمل',
  cancelled: 'ملغي',
};

const PAYMENT_LABELS: Record<string, string> = {
  jawali: 'جوالي',
  onecash: 'ون كاش',
  floosak: 'فلوسك',
  mahfazati: 'محفظتي',
  kuraimi_deposit: 'إيداع الكريمي',
  cod: 'عند الاستلام',
  workshop_credit: 'آجل (B2B)',
};

const DELIVERY_LABELS: Record<string, string> = {
  city_courier: 'مندوب داخل المدينة',
  intercity_cargo: 'شحن للمحافظات',
  store_pickup: 'استلام من المتجر',
};

function getPaymentBadge(order: EnrichedSellerOrder) {
  const method = order.customerOrder?.payment_method;
  if (order.vendor_status === 'awaiting_payment') {
    return { label: 'مراجعة السند', color: 'text-amber-600' };
  }
  if (method === 'cod') {
    return { label: 'تحصيل نقدي', color: 'text-amber-600' };
  }
  if (method === 'workshop_credit') {
    return { label: 'آجل معتمد', color: 'text-blue-600' };
  }
  return { label: 'مدفوع', color: 'text-emerald-600' };
}

function OrderWorkflowAction({
  order,
  compact = false,
  onStatusChange,
}: {
  order: EnrichedSellerOrder;
  compact?: boolean;
  onStatusChange?: OrdersTableProps['onStatusChange'];
}) {
  const orderRef = order.customerOrder?.order_number || order.id;

  const btnClass = compact
    ? 'h-8.5 px-3 rounded-xl text-[11.5px] font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all active:scale-[0.98] cursor-pointer shrink-0'
    : 'h-9 px-3 rounded-xl text-[12px] font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer';

  if (order.vendor_status === 'preparing') {
    return (
      <div className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap">
        <button
          type="button"
          onClick={() => onStatusChange?.(order.id, 'shipped')}
          className={`${btnClass} bg-[#0057FF] text-white hover:bg-blue-700 shadow-2xs`}
        >
          <Send className="w-3.5 h-3.5 shrink-0" />
          <span>تأكيد الشحن</span>
        </button>
        <Link
          href={`/orders/${orderRef}`}
          title="عرض تفاصيل الطلب"
          className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center shrink-0 transition-colors"
        >
          <Eye className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  if (order.vendor_status === 'shipped') {
    return (
      <div className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap">
        <button
          type="button"
          onClick={() => onStatusChange?.(order.id, 'delivered')}
          className={`${btnClass} bg-purple-600 text-white hover:bg-purple-700 shadow-2xs`}
        >
          <PackageCheck className="w-3.5 h-3.5 shrink-0" />
          <span>تأكيد التسليم</span>
        </button>
        <Link
          href={`/orders/${orderRef}`}
          title="عرض تفاصيل الطلب"
          className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 inline-flex items-center justify-center shrink-0 transition-colors"
        >
          <Eye className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <Link
      href={`/orders/${orderRef}`}
      className={`${btnClass} bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300`}
    >
      <Eye className="w-3.5 h-3.5 shrink-0" />
      <span>عرض التفاصيل</span>
    </Link>
  );
}

export const OrdersTable = ({
  orders,
  totalOrdersCount,
  onResetFilters,
  onStatusChange,
}: OrdersTableProps) => {
  const totalCount = totalOrdersCount ?? orders.length;

  if (orders.length === 0) {
    return (
      <div
        className="bg-white rounded-2xl border border-slate-200/90 p-10 text-center shadow-2xs"
        dir="rtl"
      >
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <PackageSearch className="w-7 h-7" />
        </div>
        <h3 className="text-base font-black text-[#0F172A] mb-1">
          لا توجد طلبات مطابقة
        </h3>
        <p className="text-xs font-bold text-slate-500 mb-5">
          جرّب تغيير خيارات الفلترة أو البحث برقم طلب آخر
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-5 py-2.5 rounded-xl bg-[#0057FF] text-white text-xs font-black hover:bg-blue-700 transition-colors cursor-pointer"
          >
            عرض جميع الطلبات
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4" dir="rtl">
      {/* ================================================================= */}
      {/* 1. عرض البطاقات للهواتف والتابلت (< 1024px)                       */}
      {/* ================================================================= */}
      <div
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
        className="lg:hidden max-h-[68dvh] overflow-y-auto overscroll-contain scroll-smooth grid grid-cols-1 md:grid-cols-2 gap-3 pb-1 [&::-webkit-scrollbar]:hidden"
      >
        {orders.map((order) => {
          const co = order.customerOrder;
          const isCancelled = order.vendor_status === 'cancelled';
          const grossTotal =
            Number(order.sub_total_yer || 0) +
            Number(order.shipping_fee_yer || 0);
          const commission = Number(order.platform_commission || 0);
          const netPayout = Number(
            order.net_vendor_payout ?? grossTotal - commission
          );

          const orderNumber = co?.order_number || `#${order.id}`;
          const recipientName =
            co?.recipient_name || `عميل #${co?.user_id ?? order.id}`;
          const fullAddress = co
            ? `${co.governorate} - ${co.district}${
                co.nearest_landmark ? ` (${co.nearest_landmark})` : ''
              }`
            : '';
          const deliveryMethod = co?.delivery_method || 'city_courier';
          const paymentMethod = co?.payment_method || '';
          const paymentBadge = getPaymentBadge(order);

          const dateObj = new Date(order.created_at);
          const formattedDate = dateObj.toLocaleDateString('ar-YE');
          const formattedTime = dateObj.toLocaleTimeString('ar-YE', {
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <div
              key={order.id}
              className={`rounded-2xl border p-4 shadow-2xs transition-all flex flex-col justify-between gap-3 ${
                isCancelled
                  ? 'bg-red-50/20 border-red-200/70'
                  : 'bg-white border-slate-200/90 hover:border-blue-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      href={`/orders/${orderNumber}`}
                      dir="ltr"
                      className="text-[14px] font-black text-[#0F172A] hover:text-blue-600 whitespace-nowrap"
                    >
                      {orderNumber}
                    </Link>
                    {order.tracking_number && (
                      <span
                        dir="ltr"
                        className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap"
                      >
                        {order.tracking_number}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 mt-1">
                    <Clock className="w-3 h-3" />
                    <span>
                      {formattedDate} • {formattedTime}
                    </span>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black border whitespace-nowrap shrink-0 ${
                    STATUS_STYLES[order.vendor_status] ||
                    'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {STATUS_LABELS[order.vendor_status] || order.vendor_status}
                </span>
              </div>

              <div className="bg-slate-50/80 rounded-xl p-2.5 border border-slate-100 space-y-1.5 text-[12px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-extrabold text-slate-800 truncate">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{recipientName}</span>
                  </span>

                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200/70 whitespace-nowrap shrink-0">
                    {deliveryMethod === 'store_pickup' ? (
                      <>
                        <Store className="w-3 h-3 text-amber-600" /> استلام
                        مباشر
                      </>
                    ) : (
                      <>
                        <Truck className="w-3 h-3 text-blue-600" />{' '}
                        {DELIVERY_LABELS[deliveryMethod] || 'توصيل'}
                      </>
                    )}
                  </span>
                </div>

                {co?.primary_phone && (
                  <p className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-slate-600">
                    <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                    <span dir="ltr">{co.primary_phone}</span>
                  </p>
                )}

                {fullAddress && (
                  <p className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-500 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{fullAddress}</span>
                  </p>
                )}
              </div>

              {!isCancelled ? (
                <div className="grid grid-cols-3 gap-1.5 bg-slate-50/60 rounded-xl p-2 border border-slate-100 text-center">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400">
                      الإجمالي
                    </span>
                    <span className="text-[11.5px] font-extrabold text-slate-600 whitespace-nowrap">
                      {grossTotal.toLocaleString()}
                    </span>
                  </div>
                  <div className="border-x border-slate-200/70">
                    <span className="block text-[10px] font-bold text-slate-400">
                      العمولة
                    </span>
                    <span className="text-[11.5px] font-extrabold text-red-500 whitespace-nowrap">
                      -{commission.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-emerald-700">
                      صافي مستحقك
                    </span>
                    <span className="text-[12px] font-black text-[#059669] whitespace-nowrap">
                      {netPayout.toLocaleString()} ر.ي
                    </span>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 rounded-xl px-3 py-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-400">
                    قيمة الطلب الملغي:
                  </span>
                  <span className="font-black text-slate-400 whitespace-nowrap">
                    {grossTotal.toLocaleString()} ر.ي
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold whitespace-nowrap">
                  <span className={paymentBadge.color}>
                    {paymentBadge.label}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500">
                    {PAYMENT_LABELS[paymentMethod] || paymentMethod}
                  </span>
                </div>

                <OrderWorkflowAction
                  order={order}
                  compact={true}
                  onStatusChange={onStatusChange}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* 2. عرض الجدول للحاسوب (>= 1024px) — صفوف أفقية متوازنة وواضحة    */}
      {/* ================================================================= */}
      <div className="hidden lg:flex bg-white rounded-[20px] border border-slate-200/90 shadow-sm overflow-hidden flex-col">
        <div
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          className="overflow-x-auto overflow-y-auto max-h-[540px] overscroll-contain scroll-smooth [&::-webkit-scrollbar]:hidden"
        >
          <table className="w-full text-right border-collapse min-w-[1140px]">
            <thead className="bg-[#F8FAFC] sticky top-0 z-10 border-b border-slate-200/80">
              <tr>
                <th className="py-3.5 px-4 text-[12.5px] font-extrabold text-slate-600 text-right whitespace-nowrap w-[165px]">
                  رقم الطلب والبوليصة
                </th>
                <th className="py-3.5 px-4 text-[12.5px] font-extrabold text-slate-600 text-right whitespace-nowrap">
                  المستلم والعنوان
                </th>
                <th className="py-3.5 px-4 text-[12.5px] font-extrabold text-slate-600 text-center whitespace-nowrap w-[195px]">
                  الاستلام والدفع
                </th>
                <th className="py-3.5 px-4 text-[12.5px] font-extrabold text-slate-600 text-center whitespace-nowrap w-[175px]">
                  التسوية (صافي المستحق)
                </th>
                <th className="py-3.5 px-4 text-[12.5px] font-extrabold text-slate-600 text-center whitespace-nowrap w-[120px]">
                  التاريخ والوقت
                </th>
                <th className="py-3.5 px-4 text-[12.5px] font-extrabold text-slate-600 text-center whitespace-nowrap w-[125px]">
                  الحالة
                </th>
                <th className="py-3.5 px-4 text-[12.5px] font-extrabold text-slate-600 text-center whitespace-nowrap w-[175px]">
                  الإجراء اللوجستي
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const co = order.customerOrder;
                const isCancelled = order.vendor_status === 'cancelled';
                const grossTotal =
                  Number(order.sub_total_yer || 0) +
                  Number(order.shipping_fee_yer || 0);
                const commission = Number(order.platform_commission || 0);
                const netPayout = Number(
                  order.net_vendor_payout ?? grossTotal - commission
                );

                const orderNumber = co?.order_number || `#${order.id}`;
                const recipientName =
                  co?.recipient_name || `عميل #${co?.user_id ?? order.id}`;
                const fullAddress = co
                  ? `${co.governorate} - ${co.district}${
                      co.nearest_landmark ? ` (${co.nearest_landmark})` : ''
                    }`
                  : '';
                const deliveryMethod = co?.delivery_method || 'city_courier';
                const paymentMethod = co?.payment_method || '';
                const paymentBadge = getPaymentBadge(order);

                const dateObj = new Date(order.created_at);
                const formattedDate = dateObj.toLocaleDateString('ar-YE');
                const formattedTime = dateObj.toLocaleTimeString('ar-YE', {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <tr
                    key={order.id}
                    className={`transition-colors hover:bg-slate-50/80 ${
                      isCancelled ? 'bg-red-50/10' : 'bg-white'
                    }`}
                  >
                    {/* 1. رقم الطلب والبوليصة (سطران فقط بدون كسر) */}
                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <Link
                        href={`/orders/${orderNumber}`}
                        dir="ltr"
                        className="text-[13.5px] font-black text-[#0F172A] hover:text-[#0057FF] transition-colors inline-block"
                      >
                        {orderNumber}
                      </Link>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          dir="ltr"
                          className="text-[11px] font-mono font-bold text-slate-400"
                        >
                          {order.tracking_number || `SUB-${order.id}`}
                        </span>
                        {co?.checkout_type === 'rfq_award' && (
                          <span className="text-[10px] font-extrabold bg-blue-50 text-blue-700 px-1.5 py-0.2 rounded">
                            RFQ
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 2. المستلم والعنوان */}
                    <td className="py-3.5 px-4 align-middle">
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <span className="text-[13.5px] font-black text-[#0F172A]">
                          {recipientName}
                        </span>
                        {co?.primary_phone && (
                          <span
                            dir="ltr"
                            className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded"
                          >
                            {co.primary_phone}
                          </span>
                        )}
                      </div>
                      {fullAddress && (
                        <p
                          className="text-[11.5px] font-bold text-slate-500 mt-1 max-w-[260px] truncate"
                          title={fullAddress}
                        >
                          {fullAddress}
                        </p>
                      )}
                    </td>

                    {/* 3. الاستلام والدفع (سطران أفقيان واضحان) */}
                    <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                      <div className="inline-flex items-center justify-center gap-1.5 text-[12.5px] font-black text-[#0F172A]">
                        {deliveryMethod === 'store_pickup' ? (
                          <Store className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        ) : (
                          <Truck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        )}
                        <span>
                          {DELIVERY_LABELS[deliveryMethod] || 'توصيل'}
                        </span>
                      </div>
                      <div className="flex items-center justify-center gap-1.5 mt-1 text-[11px] font-extrabold">
                        <span className={paymentBadge.color}>
                          {paymentBadge.label}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-500">
                          {PAYMENT_LABELS[paymentMethod] || paymentMethod}
                        </span>
                      </div>
                    </td>

                    {/* 4. التشريح المالي (صافي المستحق في سطر والتفصيل في سطر) */}
                    <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                      {!isCancelled ? (
                        <div className="inline-flex flex-col items-center">
                          <span className="text-[13.5px] font-black text-[#059669] bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-lg">
                            {netPayout.toLocaleString()} ر.ي
                          </span>
                          <span className="text-[10.5px] font-bold text-slate-400 mt-1">
                            {grossTotal.toLocaleString()}{' '}
                            <span className="text-rose-500">
                              (-{commission.toLocaleString()})
                            </span>
                          </span>
                        </div>
                      ) : (
                        <span className="text-[13px] font-black text-slate-400">
                          {grossTotal.toLocaleString()} ر.ي
                        </span>
                      )}
                    </td>

                    {/* 5. التاريخ والوقت */}
                    <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                      <span className="block text-[12.5px] font-extrabold text-[#1E293B]">
                        {formattedDate}
                      </span>
                      <span className="block text-[11px] font-bold text-slate-400 mt-0.5">
                        {formattedTime}
                      </span>
                    </td>

                    {/* 6. الحالة */}
                    <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center justify-center px-3 py-1 rounded-xl text-[11.5px] font-black border ${
                          STATUS_STYLES[order.vendor_status] ||
                          'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {STATUS_LABELS[order.vendor_status] ||
                          order.vendor_status}
                      </span>
                    </td>

                    {/* 7. الإجراء اللوجستي */}
                    <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                      <OrderWorkflowAction
                        order={order}
                        onStatusChange={onStatusChange}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 3. الترقيم السفلي                                                  */}
      {/* ================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/80 px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
        <p className="text-xs sm:text-[13px] font-bold text-slate-500">
          عرض <strong className="text-slate-800">1</strong> إلى{' '}
          <strong className="text-slate-800">{orders.length}</strong> من أصل{' '}
          <strong className="text-slate-800">{totalCount}</strong> طلب مسجل
        </p>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            className="w-8.5 h-8.5 rounded-xl flex items-center justify-center text-xs sm:text-[13px] font-black border bg-[#0057FF] text-white border-[#0057FF] shadow-xs cursor-pointer"
          >
            1
          </button>
        </div>
      </div>
    </div>
  );
};