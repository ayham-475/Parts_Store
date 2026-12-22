'use client';

import React from 'react';
import { RotateCcw } from 'lucide-react';
import type {
  InventoryMovementItem,
  MovementType,
} from '../data/inventoryMockData';

interface MovementsLogTableProps {
  items: InventoryMovementItem[];
  totalCount: number;
  onResetFilters: () => void;
}

const MOVEMENT_BADGE_MAP: Record<
  MovementType,
  { label: string; className: string }
> = {
  purchase_receipt: {
    label: 'توريد مشتريات',
    className: 'bg-[#E6F5EE] text-[#0D6B54] border-[#C7E4D8]',
  },
  sale_dispatch: {
    label: 'صرف طلب',
    className: 'bg-blue-50 text-blue-700 border-blue-200/70',
  },
  reservation: {
    label: 'حجز طلب',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  },
  customer_return: {
    label: 'مرتجع عميل',
    className: 'bg-teal-50 text-teal-700 border-teal-200/70',
  },
  stock_adjustment: {
    label: 'تسوية جرد',
    className: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  damage_writeoff: {
    label: 'تالف وشطب',
    className: 'bg-rose-50 text-rose-600 border-rose-200/80',
  },
};

export const MovementsLogTable = ({
  items,
  totalCount,
  onResetFilters,
}: MovementsLogTableProps) => {
  const getDeltaStyle = (item: InventoryMovementItem) => {
    if (item.movementType === 'damage_writeoff') return 'text-rose-600';
    if (item.movementType === 'stock_adjustment' && item.delta > 0)
      return 'text-amber-600';
    if (item.delta > 0) return 'text-[#0F6D56]';
    if (item.movementType === 'reservation') return 'text-indigo-600';
    return 'text-blue-600';
  };

  return (
    <section
      aria-label="سجل حركات المخزون التفصيلي"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      {/* عنوان الجدول */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15.5px] sm:text-[16px] font-black text-[#0F172A]">
            سجل حركات المخزون التفصيلي
          </h2>
          <p className="text-[11.5px] text-slate-400 font-medium mt-0.5">
            متابعة وتدقيق حركات المخازن الموثقة (إدخال، صرف، حجز، جرد، ومرتجعات)
          </p>
        </div>

        <span className="px-3 py-1 rounded-full bg-[#F4F8F6] border border-[#DCEAE3] text-[11.5px] font-bold text-[#0F6D56]">
          السجلات الظاهرة: {items.length} من {totalCount}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="py-14 px-6 text-center space-y-3">
          <p className="text-[14px] font-bold text-slate-600">
            لا توجد حركات مخزنية مطابقة لخيارات البحث والفلترة
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8F5EF] hover:bg-[#D7EEE3] text-[#0B5341] text-[12px] font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إظهار كل الحركات</span>
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-right border-collapse">
            <thead>
              <tr className="bg-[#F8FAFB] text-slate-500 text-[11.5px] font-bold border-b border-slate-200/70">
                <th className="py-3.5 px-5">رقم الحركة والتاريخ</th>
                <th className="py-3.5 px-3">القطعة ورقم OEM</th>
                <th className="py-3.5 px-3">نوع الحركة</th>
                <th className="py-3.5 px-3">التغيير</th>
                <th className="py-3.5 px-3">الرصيد بعد الحركة</th>
                <th className="py-3.5 px-3">المرجع</th>
                <th className="py-3.5 px-3">المنفذ</th>
                <th className="py-3.5 px-5">ملاحظات / مستند</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-[12.5px]">
              {items.map((mov) => {
                const badge = MOVEMENT_BADGE_MAP[mov.movementType];
                const formattedDelta =
                  mov.delta > 0 ? `+${mov.delta}` : `${mov.delta}`;

                return (
                  <tr
                    key={mov.id}
                    className="hover:bg-[#F5FAF7]/85 transition-colors"
                  >
                    {/* رقم الحركة والتاريخ */}
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <p className="font-extrabold text-[#0F172A]">{mov.id}</p>
                      <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                        {mov.dateLabel}
                      </p>
                    </td>

                    {/* القطعة ورقم OEM */}
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-[#0F172A] leading-snug">
                        {mov.partName}
                      </p>
                      <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                        {mov.oemNumber}
                      </p>
                    </td>

                    {/* نوع الحركة */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>

                    {/* التغيير */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`font-black text-[13px] ${getDeltaStyle(mov)}`}
                        dir="ltr"
                      >
                        {formattedDelta}
                      </span>{' '}
                      <span className="text-[11.5px] font-bold text-slate-500">
                        قطعة
                      </span>
                    </td>

                    {/* الرصيد بعد الحركة */}
                    <td className="py-3.5 px-3 font-bold text-[#0F172A] whitespace-nowrap">
                      {mov.balanceAfter} قطعة
                    </td>

                    {/* المرجع */}
                    <td className="py-3.5 px-3 font-extrabold text-slate-700 whitespace-nowrap">
                      {mov.reference}
                    </td>

                    {/* المنفذ */}
                    <td className="py-3.5 px-3 text-slate-600 font-semibold whitespace-nowrap">
                      {mov.performedBy}
                    </td>

                    {/* ملاحظات / مستند */}
                    <td className="py-3.5 px-5 text-slate-500 font-medium">
                      {mov.notes}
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