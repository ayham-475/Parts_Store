'use client';

import React from 'react';
import {
  Plus,
  Minus,
  History,
  Pencil,
  Check,
  AlertTriangle,
  X,
  RotateCcw,
} from 'lucide-react';
import {
  getStockStatus,
  type InventoryStockItem,
} from '../data/inventoryMockData';

interface StockBalancesTableProps {
  items: InventoryStockItem[];
  totalItemsCount: number;
  onResetFilters: () => void;
}

export const StockBalancesTable = ({
  items,
  totalItemsCount,
  onResetFilters,
}: StockBalancesTableProps) => {
  const renderAvailabilityBadge = (item: InventoryStockItem) => {
    const status = getStockStatus(item);

    if (status === 'available') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E6F5EE] text-[#0D6B54] border border-[#C7E4D8]">
          <Check className="w-3 h-3" strokeWidth={2.5} />
          <span>متوفر</span>
        </span>
      );
    }

    if (status === 'low') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80">
          <AlertTriangle className="w-3 h-3" />
          <span>منخفض</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-200/80">
        <X className="w-3 h-3" strokeWidth={2.5} />
        <span>نافد</span>
      </span>
    );
  };

  return (
    <section
      aria-label="جدول أرصدة القطع بالمستودع"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      {/* عنوان الجدول */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15.5px] sm:text-[16px] font-black text-[#0F172A]">
            جدول أرصدة القطع بالمستودع
          </h2>
          <p className="text-[11.5px] text-slate-400 font-medium mt-0.5">
            مراقبة الأرصدة الفعلية والمحجوزة والمتاحة للبيع وحدود التنبيه
          </p>
        </div>

        <span className="px-3 py-1 rounded-full bg-[#F4F8F6] border border-[#DCEAE3] text-[11.5px] font-bold text-[#0F6D56]">
          نتائج العرض: {items.length} من أصل {totalItemsCount}
        </span>
      </div>

      {/* الجدول المتجاوب */}
      {items.length === 0 ? (
        <div className="py-14 px-6 text-center space-y-3">
          <p className="text-[14px] font-bold text-slate-600">
            لا توجد قطع مطابقة لخيارات البحث أو الفلترة الحالية
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8F5EF] hover:bg-[#D7EEE3] text-[#0B5341] text-[12px] font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>عرض جميع القطع</span>
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-right border-collapse">
            <thead>
              <tr className="bg-[#F8FAFB] text-slate-500 text-[11.5px] font-bold border-b border-slate-200/70">
                <th className="py-3.5 px-5">القطعة ورقم OEM و SKU</th>
                <th className="py-3.5 px-3">موقع الرف</th>
                <th className="py-3.5 px-3">الفعلي</th>
                <th className="py-3.5 px-3">المحجوز</th>
                <th className="py-3.5 px-3">المتاح للبيع</th>
                <th className="py-3.5 px-3">حد التنبيه</th>
                <th className="py-3.5 px-3">حالة التوفر</th>
                <th className="py-3.5 px-5 text-center">إجراءات سريعة</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-[12.5px]">
              {items.map((item) => {
                const available = Math.max(0, item.onHand - item.reserved);

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F5FAF7]/85 transition-colors"
                  >
                    {/* القطعة ورقم OEM و SKU */}
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-[#0F172A] leading-snug">
                        {item.partName}
                      </p>
                      <p className="text-[11px] text-slate-400 font-semibold mt-0.5 tracking-wide">
                        {item.oemNumber}{' '}
                        <span className="mx-1 text-slate-300">•</span> SKU:{' '}
                        {item.sku}
                      </p>
                    </td>

                    {/* موقع الرف */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200/70 text-[11px] font-bold text-slate-600">
                        {item.shelfLocation}
                      </span>
                    </td>

                    {/* الفعلي */}
                    <td className="py-3.5 px-3 font-bold text-slate-700 whitespace-nowrap">
                      {item.onHand} قطعة
                    </td>

                    {/* المحجوز */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`font-bold ${
                          item.reserved > 0
                            ? 'text-blue-600'
                            : 'text-slate-400'
                        }`}
                      >
                        {item.reserved} قطعة
                      </span>
                    </td>

                    {/* المتاح للبيع */}
                    <td className="py-3.5 px-3 font-black text-[#0F172A] whitespace-nowrap">
                      {available} قطعة
                    </td>

                    {/* حد التنبيه */}
                    <td className="py-3.5 px-3 text-slate-600 font-semibold whitespace-nowrap">
                      {item.threshold} قطعة
                    </td>

                    {/* حالة التوفر */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {renderAvailabilityBadge(item)}
                    </td>

                    {/* إجراءات سريعة */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          title="توريد سريع (+)"
                          aria-label={`إضافة كمية للقطعة ${item.partName}`}
                          className="w-8 h-8 rounded-lg border border-slate-200/80 bg-white text-slate-600 hover:bg-[#E6F5EE] hover:border-[#A7D8C5] hover:text-[#0F6D56] inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="صرف / خصم سريع (-)"
                          aria-label={`خصم كمية للقطعة ${item.partName}`}
                          className="w-8 h-8 rounded-lg border border-slate-200/80 bg-white text-slate-600 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-700 inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="سجل حركات القطعة"
                          aria-label={`سجل حركات ${item.partName}`}
                          className="w-8 h-8 rounded-lg border border-slate-200/80 bg-white text-slate-500 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <History className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="تعديل حد التنبيه والرف"
                          aria-label={`تعديل ${item.partName}`}
                          className="w-8 h-8 rounded-lg border border-slate-200/80 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-800 inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* تذييل الجدول والترقيم كما في الصورة */}
      <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-[#FCFEFD] flex flex-wrap items-center justify-between gap-3 text-[12px]">
        <p className="text-slate-500 font-semibold">
          عرض <span className="font-black text-[#0F172A]">1 - {items.length}</span> من أصل{' '}
          <span className="font-black text-[#0F172A]">{totalItemsCount}</span> قطعة
        </p>

        <div className="flex items-center gap-1.5">
          <span className="w-8 h-8 rounded-lg bg-[#0F6D56] text-white font-bold inline-flex items-center justify-center shadow-sm">
            1
          </span>
          <span className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold inline-flex items-center justify-center cursor-pointer">
            2
          </span>
          <span className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold inline-flex items-center justify-center cursor-pointer">
            3
          </span>
        </div>
      </div>
    </section>
  );
};