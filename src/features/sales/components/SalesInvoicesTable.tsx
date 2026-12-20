'use client';

import React from 'react';
import Link from 'next/link';
import { Printer, FileText } from 'lucide-react';
import { SalesInvoice, SettlementStatus, PartCategoryType } from '../types';

interface SalesInvoicesTableProps {
  invoices: SalesInvoice[];
}

const SETTLEMENT_STYLES: Record<SettlementStatus, string> = {
  'محصّل نهائياً': 'bg-[#D1FAE5] text-[#059669]',
  'بانتظار التحصيل': 'bg-[#FEF3C7] text-[#D97706]',
  'مرتجع جزئي': 'bg-[#F3E8FF] text-[#9333EA]',
  'ملغي': 'bg-[#FEE2E2] text-[#DC2626]',
};

const CATEGORY_STYLES: Record<PartCategoryType, string> = {
  'أصلي وكالة (OEM)': 'bg-[#DBEAFE] text-[#0057FF]',
  'تجاري / بديل معتمد': 'bg-[#F1F5F9] text-[#1E293B]',
  'تشليح / مستعمل': 'bg-[#FEF3C7] text-[#B45309]',
};

export const SalesInvoicesTable = ({ invoices }: SalesInvoicesTableProps) => {
  return (
    <div
      className="bg-white rounded-[20px] border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col"
      dir="rtl"
    >
 <div className="overflow-x-auto overflow-y-auto max-h-[480px] no-scrollbar">
  <table className="w-full text-right border-collapse min-w-[1000px]">
          {/* ترويسة الجدول الثابتة */}
          <thead className="bg-[#F8FAFC] sticky top-0 z-10 border-b border-slate-200/80">
            <tr>
              <th className="py-4 px-5 text-[12.5px] font-extrabold text-slate-600">
                رقم الفاتورة والطلب
              </th>
              <th className="py-4 px-5 text-[12.5px] font-extrabold text-slate-600">
                العميل والقناة
              </th>
              <th className="py-4 px-4 text-[12.5px] font-extrabold text-slate-600 text-center">
                تصنيف القطع والماركة
              </th>
              <th className="py-4 px-4 text-[12.5px] font-extrabold text-slate-600 text-center">
                طريقة التحصيل
              </th>
              <th className="py-4 px-4 text-[12.5px] font-extrabold text-slate-600 text-center">
                إجمالي الفاتورة
              </th>
              <th className="py-4 px-4 text-[12.5px] font-extrabold text-slate-600 text-center">
                صافي الربح والهامش
              </th>
              <th className="py-4 px-4 text-[12.5px] font-extrabold text-slate-600 text-center">
                حالة التسوية
              </th>
              <th className="py-4 px-5 text-[12.5px] font-extrabold text-slate-600 text-center">
                الإجراء
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {invoices.map((inv, idx) => {
              const isCancelled = inv.settlementStatus === 'ملغي';

              return (
                <tr
                  key={`${inv.invoiceId}-${idx}`}
                  className={`transition-colors hover:bg-slate-50/70 ${
                    isCancelled ? 'bg-red-50/10' : 'bg-white'
                  }`}
                >
                  {/* 1. رقم الفاتورة والطلب */}
                  <td className="py-4 px-5 align-middle">
                    <p className="text-[14px] font-black text-[#0F172A]" dir="ltr">
                      {inv.invoiceId}
                    </p>
                    <p className="text-[11.5px] font-extrabold text-[#0057FF] mt-0.5">
                      الطلب: <span dir="ltr">{inv.orderId}</span>
                    </p>
                  </td>

                  {/* 2. العميل والقناة */}
                  <td className="py-4 px-5 align-middle">
                    <div className="flex items-center gap-2">
                      <p className="text-[13.5px] font-black text-[#0F172A]">
                        {inv.customerName}
                      </p>
                      {inv.customerType === 'ورشة معتمدة' && (
                        <span className="px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-[10px] font-black">
                          B2B
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] font-bold text-slate-500 mt-1">
                      {inv.channel} • {inv.date} ({inv.time})
                    </p>
                  </td>

                  {/* 3. تصنيف القطع والماركة */}
                  <td className="py-4 px-4 align-middle text-center">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-[11px] font-black ${
                        CATEGORY_STYLES[inv.partCategory]
                      }`}
                    >
                      {inv.partCategory}
                    </span>
                    <p className="text-[11px] font-extrabold text-slate-500 mt-1">
                      {inv.brand}
                    </p>
                  </td>

                  {/* 4. طريقة التحصيل */}
                  <td className="py-4 px-4 align-middle text-center">
                    <p
                      className={`text-[12px] font-black ${
                        isCancelled
                          ? 'text-slate-400'
                          : inv.paymentMethod.includes('الاستلام')
                          ? 'text-[#D97706]'
                          : 'text-[#059669]'
                      }`}
                    >
                      {inv.paymentMethod}
                    </p>
                  </td>

                  {/* 5. إجمالي الفاتورة */}
                  <td className="py-4 px-4 align-middle text-center">
                    <p
                      className={`text-[14.5px] font-black ${
                        isCancelled ? 'text-slate-400 line-through' : 'text-[#0F172A]'
                      }`}
                    >
                      {inv.totalAmount.toLocaleString()} ريال
                    </p>
                  </td>

                  {/* 6. صافي الربح والهامش */}
                  <td className="py-4 px-4 align-middle text-center">
                    {isCancelled ? (
                      <span className="text-[12px] font-bold text-slate-400">—</span>
                    ) : (
                      <>
                        <p className="text-[13.5px] font-black text-[#059669]">
                          +{inv.netProfit.toLocaleString()} ريال
                        </p>
                        <p className="text-[11px] font-extrabold text-slate-400 mt-0.5">
                          هامش {inv.profitPercentage}%
                        </p>
                      </>
                    )}
                  </td>

                  {/* 7. حالة التسوية */}
                  <td className="py-4 px-4 align-middle text-center">
                    <span
                      className={`inline-flex items-center justify-center px-3 py-1.5 rounded-xl text-[11.5px] font-black min-w-[96px] ${
                        SETTLEMENT_STYLES[inv.settlementStatus]
                      }`}
                    >
                      {inv.settlementStatus}
                    </span>
                  </td>

                  {/* 8. الإجراء */}
                  <td className="py-4 px-5 align-middle text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/orders/${inv.orderId.replace('#', '')}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-[12px] font-black text-[#0F172A] hover:bg-slate-50 transition-all"
                      >
                        <FileText className="w-3.5 h-3.5 text-slate-500" />
                        <span>الفاتورة</span>
                      </Link>
                      <button
                        type="button"
                        title="طباعة الفاتورة الضريبية"
                        className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* شريط الترقيم السفلي */}
      <div className="border-t border-slate-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white">
        <p className="text-[12.5px] font-bold text-slate-500">
          عرض 1 إلى {invoices.length} من أصل 245 فاتورة مبيعات مسجلة
        </p>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((page) => (
            <button
              key={page}
              type="button"
              className={`w-9 h-9 rounded-lg flex items-center justify-center text-[13px] font-black border transition-all cursor-pointer ${
                page === 1
                  ? 'bg-[#0057FF] text-white border-[#0057FF] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};