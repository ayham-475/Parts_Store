'use client';

import React from 'react';
import {
  AlertTriangle,
  XCircle,
  Plus,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import {
  getStockStatus,
  type InventoryStockItem,
} from '../data/inventoryMockData';

interface LowStockAlertsTableProps {
  items: InventoryStockItem[];
  totalCount: number;
  onResetFilters: () => void;
}

export const LowStockAlertsTable = ({
  items,
  totalCount,
  onResetFilters,
}: LowStockAlertsTableProps) => {
  return (
    <section
      aria-label="جدول تنبيهات النواقص وإعادة التوريد"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15.5px] sm:text-[16px] font-black text-[#0F172A]">
            قائمة القطع المنخفضة والنافدة
          </h2>
          <p className="text-[11.5px] text-slate-400 font-medium mt-0.5">
            القطع التي بلغت حد التنبيه أو نفدت بالكامل مع الكمية المقترح توريدها
          </p>
        </div>

        <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-[11.5px] font-bold text-amber-700">
          تنبيهات معروضة: {items.length} من {totalCount}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="py-14 px-6 text-center space-y-3">
          <p className="text-[14px] font-bold text-slate-600">
            لا توجد تنبيهات نواقص مطابقة لخيارات البحث الحالية
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8F5EF] hover:bg-[#D7EEE3] text-[#0B5341] text-[12px] font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>عرض جميع النواقص</span>
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] text-right border-collapse">
            <thead>
              <tr className="bg-[#F8FAFB] text-slate-500 text-[11.5px] font-bold border-b border-slate-200/70">
                <th className="py-3.5 px-5">القطعة ورقم OEM و SKU</th>
                <th className="py-3.5 px-3">موقع الرف</th>
                <th className="py-3.5 px-3 min-w-[200px]">
                  مستوى التوفر مقابل حد التنبيه
                </th>
                <th className="py-3.5 px-3">المحجوز</th>
                <th className="py-3.5 px-3">المقترح توريده</th>
                <th className="py-3.5 px-3">الأولوية</th>
                <th className="py-3.5 px-5 text-center">إجراء سريع</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-[12.5px]">
              {items.map((item) => {
                const status = getStockStatus(item);
                const available = Math.max(0, item.onHand - item.reserved);
                const ratio =
                  item.threshold > 0
                    ? Math.min(100, Math.round((available / item.threshold) * 100))
                    : 0;
                const isCritical = status === 'out';

                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      isCritical
                        ? 'bg-rose-50/25 hover:bg-rose-50/55'
                        : 'hover:bg-[#F5FAF7]/85'
                    }`}
                  >
                    {/* القطعة */}
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-[#0F172A] leading-snug">
                        {item.partName}
                      </p>
                      <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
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

                    {/* شريط مستوى التوفر */}
                    <td className="py-3.5 px-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span
                            className={
                              isCritical ? 'text-rose-600' : 'text-amber-700'
                            }
                          >
                            المتاح: {available} قطعة
                          </span>
                          <span className="text-slate-400">
                            الحد الأدنى: {item.threshold}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isCritical
                                ? 'bg-rose-500'
                                : 'bg-gradient-to-l from-amber-500 to-amber-400'
                            }`}
                            style={{ width: `${isCritical ? 6 : Math.max(12, ratio)}%` }}
                          />
                        </div>
                      </div>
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

                    {/* الكمية المقترح توريدها */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#E6F5EE] border border-[#C7E4D8] text-[#0D6B54] text-[11.5px] font-black">
                        +{item.suggestedReorder} قطعة
                      </span>
                    </td>

                    {/* الأولوية */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {isCritical ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-200/80">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>نافد • حرج</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80">
                          <AlertTriangle className="w-3 h-3" />
                          <span>منخفض</span>
                        </span>
                      )}
                    </td>

                    {/* إجراءات سريعة */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F6D56] hover:bg-[#0B5341] text-white text-[11.5px] font-bold shadow-sm shadow-[#0F6D56]/20 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                          <span>توريد الآن</span>
                        </button>
                        <button
                          type="button"
                          title="تعديل حد التنبيه"
                          aria-label={`تعديل حد التنبيه للقطعة ${item.partName}`}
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
    </section>
  );
};