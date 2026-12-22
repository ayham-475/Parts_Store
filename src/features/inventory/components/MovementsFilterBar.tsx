'use client';

import React from 'react';
import {
  Search,
  Calendar,
  Download,
  ClipboardCheck,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import type { MovementTimeRange, MovementType } from '../data/inventoryMockData';

export type MovementTypeFilter = 'all' | MovementType;

interface MovementsFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  typeFilter: MovementTypeFilter;
  onTypeChange: (type: MovementTypeFilter) => void;
  timeRange: MovementTimeRange;
  onTimeRangeChange: (range: MovementTimeRange) => void;
  totalCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

const MOVEMENT_TABS: { id: MovementTypeFilter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'purchase_receipt', label: 'توريد مشتريات' },
  { id: 'sale_dispatch', label: 'صرف طلبات' },
  { id: 'reservation', label: 'حجز طلب' },
  { id: 'customer_return', label: 'مرتجع عميل' },
  { id: 'stock_adjustment', label: 'تسوية جرد' },
  { id: 'damage_writeoff', label: 'تالف وشطب' },
];

export const MovementsFilterBar = ({
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeChange,
  timeRange,
  onTimeRangeChange,
  totalCount,
  hasActiveFilters,
  onResetFilters,
}: MovementsFilterBarProps) => {
  return (
    <section
      aria-label="فلاتر حركات المخزون"
      className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4"
    >
      {/* الصف الأول: شرائح نوع الحركة */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {MOVEMENT_TABS.map((tab) => {
            const isActive = typeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTypeChange(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#E5F4ED] text-[#0B5341] border-[#A7D8C5] ring-2 ring-[#0F6D56]/10'
                    : 'bg-[#F8FAFB] text-slate-600 border-slate-200/80 hover:bg-[#EDF7F3] hover:text-[#0C5A47]'
                }`}
              >
                {tab.label}
                {tab.id === 'all' && (
                  <span className="mr-1 text-[11px] font-black">
                    ({totalCount})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* أزرار العمليات الرئيسية */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200/90 text-[12px] font-bold text-slate-700 hover:bg-[#F4F8F6] hover:border-[#C7E4D8] transition-colors cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 text-[#0F6D56]" />
            <span>بدء جرد فعلي</span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-l from-[#127A60] to-[#0C5A47] hover:from-[#148A6D] hover:to-[#0E6852] text-white text-[12px] font-bold shadow-sm shadow-[#0F6D56]/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>تسجيل حركة مخزون</span>
          </button>
        </div>
      </div>

      {/* الصف الثاني: البحث + الفترة الزمنية + تصدير التقرير */}
      <div className="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {/* البحث */}
          <div className="relative flex-1 min-w-[230px] max-w-[360px]">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث برقم الحركة، اسم القطعة، OEM، المرجع، أو المنفذ..."
              className="w-full pr-10 pl-8 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12.5px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#127A60] focus:ring-2 focus:ring-[#127A60]/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="مسح البحث"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* فلتر الفترة الزمنية */}
          <div className="relative inline-flex items-center">
            <Calendar className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
            <select
              value={timeRange}
              onChange={(e) =>
                onTimeRangeChange(e.target.value as MovementTimeRange)
              }
              className="pr-9 pl-4 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-bold text-slate-700 focus:outline-none focus:bg-white focus:border-[#127A60] cursor-pointer"
            >
              <option value="all">كل الفترات</option>
              <option value="today">اليوم فقط</option>
              <option value="7d">آخر 7 أيام</option>
              <option value="30d">آخر 30 يوماً</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/70 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط</span>
            </button>
          )}

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200/90 text-[12px] font-bold text-slate-700 hover:bg-[#F4F8F6] hover:border-[#C7E4D8] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>تصدير التقرير</span>
          </button>
        </div>
      </div>
    </section>
  );
};