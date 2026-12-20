'use client';

import React from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  UserCheck,
  FileText,
  AlertTriangle,
  Clock,
  History,
} from 'lucide-react';
import { InventoryMovement } from '../types';

interface MovementsTableProps {
  movements: InventoryMovement[];
}

export const MovementsTable = ({ movements }: MovementsTableProps) => {
  if (movements.length === 0) {
    return (
      <div
        className="bg-white rounded-2xl border border-slate-200/90 p-10 text-center shadow-2xs"
        dir="rtl"
      >
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <History className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-black text-[#0F172A] mb-1">
          لا توجد حركات مخزنية مطابقة
        </h3>
        <p className="text-xs font-bold text-slate-500">
          جرّب تعديل خيارات التصفية أو نطاق التاريخ
        </p>
      </div>
    );
  }

  return (
    <div dir="rtl">
      {/* ================================================================= */}
      {/* 1. عرض البطاقات للهواتف والتابلت (< 1024px) مع سكرول ناعم ومخفي   */}
      {/* ================================================================= */}
      <div
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        className="lg:hidden max-h-[68dvh] overflow-y-auto overscroll-contain scroll-smooth grid grid-cols-1 md:grid-cols-2 gap-3 [&::-webkit-scrollbar]:hidden"
      >
        {movements.map((mov) => {
          const isAdd = mov.qtyChange > 0;
          const isAdjustment = mov.type === 'تسوية جرد';

          return (
            <div
              key={mov.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs flex flex-col justify-between gap-2.5"
            >
              {/* الصف العلوي: المستودع + نوع الحركة + الكمية المتحركة */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2.5 py-0.5 bg-[#D1FAE5] text-[#059669] rounded-md text-[11px] font-black">
                    {mov.warehouse}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-black ${
                      isAdjustment
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : isAdd
                        ? 'bg-blue-50 text-[#0057FF]'
                        : 'bg-red-50 text-red-600'
                    }`}
                  >
                    {isAdjustment && <AlertTriangle className="w-3 h-3" />}
                    {mov.type}
                  </span>
                </div>

                <span
                  dir="ltr"
                  className={`text-[16px] font-black px-2.5 py-0.5 rounded-lg ${
                    isAdd
                      ? 'bg-emerald-50 text-[#059669]'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {isAdd ? `+${mov.qtyChange}` : mov.qtyChange}
                </span>
              </div>

              {/* اسم الصنف والرمز */}
              <div>
                <h4 className="text-[13.5px] font-black text-[#0F172A]">
                  {mov.itemName}
                </h4>
                <p className="text-[11px] font-bold text-slate-400 mt-0.5" dir="ltr">
                  SKU: {mov.itemSku}
                </p>
              </div>

              {/* الرصيد بعد الحركة + الموظف المنفذ */}
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <UserCheck className="w-3.5 h-3.5 text-slate-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-black text-[#0F172A] truncate">
                      {mov.staffName}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400">
                      {mov.staffRole}
                    </p>
                  </div>
                </div>

                <div className="text-left shrink-0">
                  <span className="block text-[9.5px] font-bold text-slate-400">
                    الرصيد بعد
                  </span>
                  <span className="inline-block px-2.5 py-0.5 bg-white border border-slate-200 rounded-md text-[12.5px] font-black text-[#0F172A]">
                    {mov.balanceAfter}
                  </span>
                </div>
              </div>

              {/* الملاحظات إن وجدت */}
              {mov.notes && (
                <p className="text-[11px] font-bold text-amber-800 bg-amber-50/80 border border-amber-100 rounded-lg px-2.5 py-1.5">
                  السبب: {mov.notes}
                </p>
              )}

              {/* التذييل: المرجع + التاريخ والوقت */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div>
                  {mov.referenceType === 'order' ? (
                    <Link
                      href={`/orders/${mov.referenceId}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-[#0057FF] border border-blue-200 rounded-lg text-[11px] font-black"
                    >
                      <span>{mov.reference}</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  ) : mov.referenceType === 'po' ? (
                    <button
                      type="button"
                      onClick={() => alert(`عرض مستند أمر الشراء: ${mov.reference}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-black cursor-pointer"
                    >
                      <FileText className="w-3 h-3" />
                      <span dir="ltr">{mov.reference}</span>
                    </button>
                  ) : (
                    <span className="text-[11px] font-black text-amber-700">
                      {mov.reference}
                    </span>
                  )}
                </div>

                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-400">
                  <Clock className="w-3 h-3" />
                  <span>
                    {mov.date} • {mov.time}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* 2. عرض الجدول الكامل للحاسوب (>= 1024px)                          */}
      {/* ================================================================= */}
      <div className="hidden lg:flex bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex-col">
        <div
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          className="overflow-x-auto overflow-y-auto max-h-[500px] overscroll-contain scroll-smooth [&::-webkit-scrollbar]:hidden"
        >
          <table className="w-full text-right border-collapse min-w-[1050px]">
            <thead className="bg-[#F8FAFC] sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="py-4 px-5 text-[12px] font-extrabold text-slate-500 text-center">
                  المستودع
                </th>
                <th className="py-4 px-4 text-[12px] font-extrabold text-slate-500 text-center">
                  نوع العملية
                </th>
                <th className="py-4 px-5 text-[12px] font-extrabold text-slate-500 text-right">
                  الصنف والرمز
                </th>
                <th className="py-4 px-4 text-[12px] font-extrabold text-slate-500 text-center">
                  الكمية المتحركة
                </th>
                <th className="py-4 px-4 text-[12px] font-extrabold text-slate-500 text-center">
                  الرصيد بعد الحركة
                </th>
                <th className="py-4 px-4 text-[12px] font-extrabold text-slate-500 text-right">
                  بواسطة الموظف (المساءلة)
                </th>
                <th className="py-4 px-4 text-[12px] font-extrabold text-slate-500 text-center">
                  المرجع / السبب والملاحظات
                </th>
                <th className="py-4 px-5 text-[12px] font-extrabold text-slate-500 text-center">
                  التاريخ والوقت
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {movements.map((mov) => {
                const isAdd = mov.qtyChange > 0;
                const isAdjustment = mov.type === 'تسوية جرد';

                return (
                  <tr key={mov.id} className="hover:bg-slate-50/70 transition-colors bg-white">
                    <td className="py-4 px-5 align-middle text-center">
                      <span className="inline-block px-3.5 py-1 bg-[#D1FAE5] text-[#059669] rounded-lg text-[12px] font-black">
                        {mov.warehouse}
                      </span>
                    </td>

                    <td className="py-4 px-4 align-middle text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[12px] font-black ${
                          isAdjustment
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : isAdd
                            ? 'bg-blue-50 text-[#0057FF]'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {isAdjustment && <AlertTriangle className="w-3.5 h-3.5" />}
                        {mov.type}
                      </span>
                    </td>

                    <td className="py-4 px-5 align-middle text-right">
                      <p className="text-[13.5px] font-black text-[#0F172A]">{mov.itemName}</p>
                      <p className="text-[11px] font-bold text-slate-400 mt-0.5" dir="ltr">
                        SKU: {mov.itemSku}
                      </p>
                    </td>

                    <td className="py-4 px-4 align-middle text-center">
                      <span
                        className={`text-[15px] font-black ${
                          isAdd ? 'text-[#059669]' : 'text-red-600'
                        }`}
                        dir="ltr"
                      >
                        {isAdd ? '+' : ''}
                        {mov.qtyChange}
                      </span>
                    </td>

                    <td className="py-4 px-4 align-middle text-center">
                      <span className="inline-block px-3 py-1 bg-slate-100 rounded-lg text-[14px] font-black text-[#0F172A]">
                        {mov.balanceAfter}
                      </span>
                    </td>

                    <td className="py-4 px-4 align-middle text-right">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                          <UserCheck className="w-3.5 h-3.5 text-slate-600" />
                        </div>
                        <div>
                          <p className="text-[12.5px] font-black text-[#0F172A]">{mov.staffName}</p>
                          <p className="text-[10.5px] font-bold text-slate-400">{mov.staffRole}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 align-middle text-center">
                      {mov.referenceType === 'order' ? (
                        <Link
                          href={`/orders/${mov.referenceId}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 hover:bg-blue-100 text-[#0057FF] border border-blue-200 rounded-lg text-[12px] font-black transition-colors"
                        >
                          <span>{mov.reference}</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      ) : mov.referenceType === 'po' ? (
                        <button
                          type="button"
                          onClick={() => alert(`عرض مستند أمر الشراء: ${mov.reference}`)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[12px] font-black transition-colors cursor-pointer"
                        >
                          <FileText className="w-3 h-3" />
                          <span dir="ltr">{mov.reference}</span>
                        </button>
                      ) : (
                        <div className="flex flex-col items-center">
                          <span className="text-[12px] font-black text-amber-700">
                            {mov.reference}
                          </span>
                          {mov.notes && (
                            <span
                              className="text-[10.5px] font-bold text-slate-500 mt-0.5 max-w-[180px] truncate"
                              title={mov.notes}
                            >
                              السبب: {mov.notes}
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-5 align-middle text-center whitespace-nowrap" dir="ltr">
                      <p className="text-[12.5px] font-black text-[#0F172A]">{mov.date}</p>
                      <p className="text-[11px] font-bold text-slate-400 mt-0.5">{mov.time}</p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};