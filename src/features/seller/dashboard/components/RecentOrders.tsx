'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  User,
  Wrench,
  ShoppingBag,
  Truck,
  Store,
} from 'lucide-react';
import { EnrichedSellerOrder } from '../../../orders/services/order.service';

interface RecentOrdersProps {
  orders: EnrichedSellerOrder[];
  maxItems?: number;
}

interface StatusVisualConfig {
  label: string;
  badgeStyle: string;
  dotColor: string;
}

const VENDOR_STATUS_MAP: Record<string, StatusVisualConfig> = {
  awaiting_payment: {
    label: 'بانتظار تأكيد السداد',
    badgeStyle: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dotColor: 'bg-amber-500',
  },
  pending: {
    label: 'طلب جديد',
    badgeStyle: 'bg-blue-50 text-blue-700 border-blue-200/80',
    dotColor: 'bg-blue-600',
  },
  confirmed: {
    label: 'مؤكد',
    badgeStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    dotColor: 'bg-indigo-600',
  },
  preparing: {
    label: 'قيد التجهيز',
    badgeStyle: 'bg-orange-50 text-orange-700 border-orange-200/80',
    dotColor: 'bg-orange-500',
  },
  shipped: {
    label: 'تم الشحن',
    badgeStyle: 'bg-sky-50 text-sky-700 border-sky-200/80',
    dotColor: 'bg-sky-500',
  },
  delivered: {
    label: 'مكتمل التسليم',
    badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dotColor: 'bg-emerald-500',
  },
  cancelled: {
    label: 'ملغي',
    badgeStyle: 'bg-red-50 text-red-700 border-red-200/80',
    dotColor: 'bg-red-500',
  },
};

function formatOrderTime(isoDate?: string): string {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;

  const diffMins = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMins >= 0 && diffMins < 60) {
    return diffMins <= 1 ? 'الآن' : `منذ ${diffMins} دقيقة`;
  }
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours >= 1 && diffHours < 24) {
    return `منذ ${diffHours} ساعة`;
  }

  return date.toLocaleDateString('ar-YE', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const RecentOrders = ({
  orders = [],
  maxItems = 6,
}: RecentOrdersProps) => {
  // ترتيب الطلبات من الأحدث إلى الأقدم وأخذ أحدث الطلبات للعرض المختصر
  const latestOrders = useMemo(() => {
    return [...orders]
      .sort(
        (a, b) =>
          new Date(b.created_at ?? 0).getTime() -
          new Date(a.created_at ?? 0).getTime()
      )
      .slice(0, maxItems);
  }, [orders, maxItems]);

  return (
    <div
      className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-2xs h-full min-h-[340px] flex flex-col"
      dir="rtl"
    >
      {/* ترويسة البطاقة */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-[15px] sm:text-[16px] font-black text-[#0F172A]">
            أحدث الطلبات
          </h3>
          {orders.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10.5px] font-extrabold">
              {orders.length}
            </span>
          )}
        </div>

        <Link
          href="/orders"
          className="text-[11.5px] font-extrabold text-blue-600 hover:text-blue-700 flex items-center gap-1 py-1 transition-colors"
        >
          <span>عرض الكل</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* حالة عدم وجود طلبات */}
      {latestOrders.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200 p-6">
          <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center mb-2.5 shadow-2xs">
            <ShoppingBag className="w-5 h-5 text-slate-400" />
          </div>
          <p className="text-[13px] font-black text-slate-700">
            لا توجد طلبات واردة لمتجرك حتى الآن
          </p>
          <p className="text-[11px] font-bold text-slate-400 mt-1 max-w-[260px]">
            ستظهر هنا أحدث طلبات العملاء والورش فور إتمامها لمتابعتها وتجهيزها
          </p>
        </div>
      ) : (
        <>
          {/* ================================================================= */}
          {/* 1. عرض البطاقات للهواتف (< 640px): مريح للمس وبدون تمرير أفقي     */}
          {/* ================================================================= */}
          <div className="sm:hidden space-y-2.5 flex-1">
            {latestOrders.map((order) => {
              const statusInfo = VENDOR_STATUS_MAP[order.vendor_status] ?? {
                label: order.vendor_status || 'قيد المتابعة',
                badgeStyle: 'bg-slate-100 text-slate-700 border-slate-200',
                dotColor: 'bg-slate-400',
              };

              const customerOrder = order.customerOrder;
              const isWorkshop = customerOrder?.buyer_mode === 'b2b';
              const displayOrderNumber =
                customerOrder?.order_number || `#SUB-${order.id}`;
              const customerDisplayName =
                customerOrder?.workshop_receiver_name ||
                customerOrder?.recipient_name ||
                `طلب عميل #${order.customer_order_id}`;
              const subTotal = Number(order.sub_total_yer ?? 0);

              return (
                <Link
                  key={order.id}
                  href={`/orders?selected=${encodeURIComponent(String(order.id))}`}
                  className="block p-3.5 rounded-2xl bg-slate-50/70 hover:bg-slate-100/70 border border-slate-200/70 transition-all active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${statusInfo.dotColor}`}
                      />
                      <span
                        dir="ltr"
                        className="font-black text-[12.5px] text-[#0F172A] truncate"
                      >
                        {displayOrderNumber}
                      </span>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold border shrink-0 ${statusInfo.badgeStyle}`}
                    >
                      {statusInfo.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <div className="flex items-center gap-1.5 text-slate-700 font-bold min-w-0">
                      {isWorkshop ? (
                        <Wrench className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      ) : (
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <span className="truncate">{customerDisplayName}</span>
                    </div>

                    <span
                      className="font-black text-[#0F172A] shrink-0"
                      dir="ltr"
                    >
                      {subTotal.toLocaleString()}{' '}
                      <span className="text-[10.5px] text-slate-500">ر.ي</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-200/60 text-[10.5px] text-slate-400 font-bold">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatOrderTime(order.created_at)}
                    </span>
                    <span className="text-blue-600 font-extrabold flex items-center gap-0.5">
                      <span>إدارة الطلب</span>
                      <ArrowLeft className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* ================================================================= */}
          {/* 2. عرض الجدول للتابلت والحاسوب (>= 640px)                         */}
          {/* ================================================================= */}
          <div className="hidden sm:block flex-1 overflow-x-auto no-scrollbar">
            <table className="w-full text-right text-[12px] border-collapse">
              <thead className="text-slate-400 font-extrabold border-b border-slate-100 bg-slate-50/50">
                <tr>
                  <th className="py-2.5 px-2.5 rounded-r-lg">رقم الطلب</th>
                  <th className="py-2.5 px-2.5">المشتري / الجهة</th>
                  <th className="py-2.5 px-2.5">قيمة القطع</th>
                  <th className="py-2.5 px-2.5">حالة التجهيز</th>
                  <th className="py-2.5 px-2.5 rounded-l-lg text-left">الوقت</th>
                </tr>
              </thead>
              <tbody className="font-extrabold text-slate-700 divide-y divide-slate-100/80">
                {latestOrders.map((order) => {
                  const statusInfo = VENDOR_STATUS_MAP[order.vendor_status] ?? {
                    label: order.vendor_status || 'قيد المتابعة',
                    badgeStyle: 'bg-slate-100 text-slate-700 border-slate-200',
                    dotColor: 'bg-slate-400',
                  };

                  const customerOrder = order.customerOrder;
                  const isWorkshop = customerOrder?.buyer_mode === 'b2b';
                  const isStorePickup =
                    customerOrder?.delivery_method === 'store_pickup';
                  const displayOrderNumber =
                    customerOrder?.order_number || `#SUB-${order.id}`;
                  const customerDisplayName =
                    customerOrder?.workshop_receiver_name ||
                    customerOrder?.recipient_name ||
                    `طلب عميل #${order.customer_order_id}`;
                  const subTotal = Number(order.sub_total_yer ?? 0);

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-50/90 transition-colors group"
                    >
                      {/* 1. رقم الطلب */}
                      <td className="py-3 px-2.5 text-[#0F172A] whitespace-nowrap">
                        <Link
                          href={`/orders?selected=${encodeURIComponent(String(order.id))}`}
                          className="inline-flex items-center gap-2 group-hover:text-blue-600 transition-colors"
                        >
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${statusInfo.dotColor}`}
                          />
                          <span dir="ltr" className="font-black">
                            {displayOrderNumber}
                          </span>
                        </Link>
                      </td>

                      {/* 2. العميل أو الورشة + نوع التوصيل */}
                      <td className="py-3 px-2.5 max-w-[190px]">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-slate-800">
                            {customerDisplayName}
                          </span>
                          {isWorkshop && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100/80 text-amber-800 text-[9.5px] font-black shrink-0">
                              ورشة
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 mt-0.5 flex items-center gap-1">
                          {isStorePickup ? (
                            <>
                              <Store className="w-2.5 h-2.5" />
                              <span>استلام من المتجر</span>
                            </>
                          ) : (
                            <>
                              <Truck className="w-2.5 h-2.5" />
                              <span>{customerOrder?.governorate || 'توصيل'}</span>
                            </>
                          )}
                        </p>
                      </td>

                      {/* 3. قيمة القطع */}
                      <td
                        className="py-3 px-2.5 text-[#0F172A] whitespace-nowrap"
                        dir="ltr"
                      >
                        <span className="font-black">
                          {subTotal.toLocaleString()}
                        </span>{' '}
                        <span className="text-[10.5px] font-bold text-slate-400">
                          ر.ي
                        </span>
                      </td>

                      {/* 4. حالة التجهيز */}
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10.5px] font-extrabold border ${statusInfo.badgeStyle}`}
                        >
                          {statusInfo.label}
                        </span>
                      </td>

                      {/* 5. الوقت */}
                      <td className="py-3 px-2.5 text-slate-400 font-bold text-[11px] whitespace-nowrap text-left">
                        {formatOrderTime(order.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};