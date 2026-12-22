'use client';

import React from 'react';
import { Check, RefreshCw, MoreHorizontal } from 'lucide-react';
import { RECENT_ORDERS_DATA, type RecentOrderItem } from '../dashboardMockData';

function renderOrderStatusBadge(status: RecentOrderItem['orderStatus']) {
  if (status === 'delivered') {
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E6F5EE] text-[#0D6B54]">
        تم التسليم
      </span>
    );
  }
  if (status === 'awaiting_receipt') {
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/70">
        بانتظار الإيصال
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700">
      قيد التجهيز
    </span>
  );
}

export const RecentOrdersTable = () => {
  return (
    <div className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] h-full flex flex-col">
      {/* رأس الجدول */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-[15.5px] sm:text-[16px] font-black text-[#0F172A]">
          أحدث الطلبات وتأكيد التوافق
        </h2>

        <span className="text-[12px] font-bold text-[#0F6D56] hover:text-[#0B5341] cursor-pointer transition-colors">
          عرض الكل
        </span>
      </div>

      {/* الجدول المتجاوب */}
      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full min-w-[680px] text-right border-collapse">
          <thead>
            <tr className="bg-[#F8FAFB] text-slate-500 text-[11.5px] font-bold border-y border-slate-200/70">
              <th className="py-3 px-3 rounded-r-lg">رقم الطلب</th>
              <th className="py-3 px-3">العميل والسيارة</th>
              <th className="py-3 px-3">المبلغ</th>
              <th className="py-3 px-3">طريقة الدفع</th>
              <th className="py-3 px-3">توافق القطعة</th>
              <th className="py-3 px-3">الحالة</th>
              <th className="py-3 px-3 text-center rounded-l-lg">الإجراء</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-[12.5px]">
            {RECENT_ORDERS_DATA.map((order) => (
              <tr
                key={order.id}
                className="hover:bg-[#F5FAF7]/80 transition-colors"
              >
                <td className="py-3.5 px-3 font-extrabold text-[#0F172A] whitespace-nowrap">
                  {order.id}
                </td>

                <td className="py-3.5 px-3">
                  <p className="font-bold text-[#0F172A] leading-snug">
                    {order.customerName}
                  </p>
                  <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                    {order.carModel}
                  </p>
                </td>

                <td className="py-3.5 px-3 font-extrabold text-[#0F172A] whitespace-nowrap">
                  {order.amount}
                </td>

                <td className="py-3.5 px-3 text-slate-600 font-semibold whitespace-nowrap">
                  {order.paymentMethod}
                </td>

                <td className="py-3.5 px-3 whitespace-nowrap">
                  {order.fitmentStatus === 'verified' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E6F5EE] text-[#0D6B54]">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      <span>تم التحقق</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/70">
                      <RefreshCw className="w-3 h-3" />
                      <span>قيد الفحص</span>
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-3 whitespace-nowrap">
                  {renderOrderStatusBadge(order.orderStatus)}
                </td>

                <td className="py-3.5 px-3 text-center">
                  <button
                    type="button"
                    aria-label={`خيارات الطلب ${order.id}`}
                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};