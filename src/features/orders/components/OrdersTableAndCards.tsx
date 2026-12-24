'use client';

import React from 'react';
import Link from 'next/link';
import {
  Eye,
  Printer,
  Check,
  RefreshCw,
  Truck,
  Store,
  RotateCcw,
  Car,
} from 'lucide-react';
import {
  DELIVERY_DRIVERS,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_META,
  formatYER,
  isOrderFitmentVerified,
  type OrderRecord,
} from '../ordersMockData';

interface OrdersTableAndCardsProps {
  orders: OrderRecord[];
  totalCount: number;
  onResetFilters: () => void;
}

export const OrdersTableAndCards = ({
  orders,
  totalCount,
  onResetFilters,
}: OrdersTableAndCardsProps) => {
  const getDriverName = (driverId?: string | null) => {
    if (!driverId) return 'غير مُسند';
    return DELIVERY_DRIVERS.find((d) => d.id === driverId)?.name ?? 'غير مُسند';
  };

  return (
    <section
      aria-label="قائمة الطلبات"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      {/* عنوان القسم */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15.5px] sm:text-[16px] font-black text-[#0F172A]">
            سجل الطلبات ومتابعة التنفيذ
          </h2>
          <p className="text-[11.5px] text-slate-400 font-medium mt-0.5">
            راجع حالة الدفع، توافق القطع مع السيارة، وإسناد مندوب التوصيل
          </p>
        </div>

        <span className="px-3 py-1 rounded-full bg-[#F4F8F6] border border-[#DCEAE3] text-[11.5px] font-bold text-[#0F6D56]">
          المعروض: {orders.length} من أصل {totalCount}
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="py-14 px-6 text-center space-y-3">
          <p className="text-[14px] font-bold text-slate-600">
            لا توجد طلبات مطابقة لخيارات البحث أو الفلترة الحالية
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8F5EF] hover:bg-[#D7EEE3] text-[#0B5341] text-[12px] font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>عرض جميع الطلبات</span>
          </button>
        </div>
      ) : (
        <>
          {/* 1. جدول الحاسوب والتابلت (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[980px] text-right border-collapse">
              <thead>
                <tr className="bg-[#F8FAFB] text-slate-500 text-[11.5px] font-bold border-b border-slate-200/70">
                  <th className="py-3.5 px-5">رقم الطلب والتاريخ</th>
                  <th className="py-3.5 px-3">العميل والسيارة</th>
                  <th className="py-3.5 px-3">القطع</th>
                  <th className="py-3.5 px-3">الإجمالي والدفع</th>
                  <th className="py-3.5 px-3">الاستلام والمندوب</th>
                  <th className="py-3.5 px-3">التوافق</th>
                  <th className="py-3.5 px-3">الحالة</th>
                  <th className="py-3.5 px-5 text-center">إجراءات</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-[12.5px]">
                {orders.map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.orderStatus];
                  const payMeta = PAYMENT_STATUS_META[order.paymentStatus];
                  const fitmentOk = isOrderFitmentVerified(order);
                  const totalQty = order.items.reduce((s, i) => s + i.quantity, 0);

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#F5FAF7]/85 transition-colors"
                    >
                      {/* رقم الطلب */}
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <Link
                          href={`/dashboard/orders/${order.id}`}
                          className="font-black text-[#0F6D56] hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                          {order.placedAt}
                        </p>
                      </td>

                      {/* العميل والسيارة */}
                      <td className="py-3.5 px-3">
                        <p className="font-bold text-[#0F172A] leading-snug">
                          {order.customerName}
                        </p>
                        <p className="text-[11px] text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                          <Car className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{order.vehicleLabel}</span>
                        </p>
                      </td>

                      {/* عدد القطع */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold text-[11.5px]">
                          {totalQty} قطعة
                        </span>
                      </td>

                      {/* الإجمالي والدفع */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <p className="font-black text-[#0F172A]">
                          {formatYER(order.grandTotalYer)}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10.5px] text-slate-500 font-medium">
                            {PAYMENT_METHOD_LABELS[order.payment.paymentMethod]}
                          </span>
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9.5px] font-bold border ${payMeta.badgeClass}`}
                          >
                            {payMeta.label}
                          </span>
                        </div>
                      </td>

                      {/* الاستلام والمندوب */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {order.deliveryMethod === 'pickup' ? (
                          <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-slate-700">
                            <Store className="w-3.5 h-3.5 text-[#0F6D56]" />
                            <span>استلام من المحل</span>
                          </span>
                        ) : (
                          <div>
                            <p className="inline-flex items-center gap-1 text-[11.5px] font-bold text-slate-700">
                              <Truck className="w-3.5 h-3.5 text-blue-600" />
                              <span>توصيل للمنزل</span>
                            </p>
                            <p className="text-[10.5px] text-slate-400 font-medium mt-0.5">
                              {getDriverName(order.assignedDriverId)}
                            </p>
                          </div>
                        )}
                      </td>

                      {/* التوافق */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {fitmentOk ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E6F5EE] text-[#0D6B54] border border-[#C7E4D8]">
                            <Check className="w-3 h-3" strokeWidth={2.5} />
                            <span>تم التحقق</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80">
                            <RefreshCw className="w-3 h-3" />
                            <span>قيد الفحص</span>
                          </span>
                        )}
                      </td>

                      {/* الحالة */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusMeta.badgeClass}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`}
                          />
                          <span>{statusMeta.label}</span>
                        </span>
                      </td>

                      {/* إجراءات */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-center gap-1.5">
                          <Link
                            href={`/dashboard/orders/${order.id}`}
                            title="عرض تفاصيل الطلب وفحص التوافق"
                            className="w-8 h-8 rounded-lg border border-slate-200/80 bg-white text-slate-600 hover:bg-[#E6F5EE] hover:border-[#A7D8C5] hover:text-[#0F6D56] inline-flex items-center justify-center transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link
                            href={`/dashboard/orders/${order.id}?print=1`}
                            title="طباعة الفاتورة / بوليصة التسليم"
                            className="w-8 h-8 rounded-lg border border-slate-200/80 bg-white text-slate-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 inline-flex items-center justify-center transition-colors"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 2. بطاقات الجوال المتجاوبة (< md) بدون تمرير أفقي */}
          <div className="md:hidden divide-y divide-slate-100">
            {orders.map((order) => {
              const statusMeta = ORDER_STATUS_META[order.orderStatus];
              const fitmentOk = isOrderFitmentVerified(order);
              const totalQty = order.items.reduce((s, i) => s + i.quantity, 0);

              return (
                <div key={order.id} className="p-4 space-y-3 bg-white">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/dashboard/orders/${order.id}`}
                        className="text-[14px] font-black text-[#0F6D56]"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="text-[11px] text-slate-400 font-medium">
                        {order.placedAt}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusMeta.badgeClass}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`}
                      />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>

                  <div className="bg-[#F8FAFB] rounded-xl p-3 space-y-1.5 border border-slate-100">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-bold text-[#0F172A]">
                        {order.customerName}
                      </p>
                      <span className="text-[13px] font-black text-[#0F172A]">
                        {formatYER(order.grandTotalYer)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Car className="w-3.5 h-3.5 text-slate-400" />
                        {order.vehicleLabel}
                      </span>
                      <span>
                        {totalQty} قطعة •{' '}
                        {PAYMENT_METHOD_LABELS[order.payment.paymentMethod]}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {fitmentOk ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E6F5EE] text-[#0D6B54]">
                        <Check className="w-3 h-3" strokeWidth={2.5} />
                        توافق مؤكد
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/70">
                        <RefreshCw className="w-3 h-3" />
                        بانتظار الفحص
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/orders/${order.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F6D56] text-white text-[11.5px] font-bold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>التفاصيل</span>
                      </Link>
                      <Link
                        href={`/dashboard/orders/${order.id}?print=1`}
                        className="w-8 h-8 rounded-lg border border-slate-200 text-slate-600 inline-flex items-center justify-center"
                        aria-label="طباعة الفاتورة"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* تذييل الجدول */}
      <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-[#FCFEFD] flex flex-wrap items-center justify-between gap-3 text-[12px]">
        <p className="text-slate-500 font-semibold">
          عرض{' '}
          <span className="font-black text-[#0F172A]">
            {orders.length > 0 ? `1 - ${orders.length}` : '0'}
          </span>{' '}
          من أصل{' '}
          <span className="font-black text-[#0F172A]">{totalCount}</span> طلب
        </p>

        <div className="flex items-center gap-1.5">
          <span className="w-8 h-8 rounded-lg bg-[#0F6D56] text-white font-bold inline-flex items-center justify-center shadow-sm">
            1
          </span>
        </div>
      </div>
    </section>
  );
};