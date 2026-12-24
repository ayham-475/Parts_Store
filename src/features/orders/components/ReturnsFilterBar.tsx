'use client';

import React from 'react';
import { Search, Download, RotateCcw } from 'lucide-react';
import {
  RETURN_REASON_LABELS,
  type InspectionDecision,
  type ReturnReasonCategory,
} from '../ordersMockData';

export type ReturnTabKey =
  |  'all'
  | 'pending_review'
  | 'received'
  | 'approved_good'
  | 'approved_damaged'
  | 'rejected';

interface ReturnsFilterBarProps {
  activeTab: ReturnTabKey;
  onTabChange: (tab: ReturnTabKey) => void;
  tabCounts: Record<ReturnTabKey, number>;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  reasonFilter: 'all' | ReturnReasonCategory;
  onReasonFilterChange: (val: 'all' | ReturnReasonCategory) => void;
  inspectionFilter: 'all' | InspectionDecision;
  onInspectionFilterChange: (val: 'all' | InspectionDecision) => void;
  onExportCsv: () => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const RETURN_TABS: { key: ReturnTabKey; label: string }[] = [
  { key: 'all', label: 'الكل' },
  { key: 'pending_review', label: 'جديد' },
  { key: 'received', label: 'قيد الفحص' },
  { key: 'approved_good', label: 'مقبول - معاد للمخزون' },
  { key: 'approved_damaged', label: 'مقبول - تالف' },
  { key: 'rejected', label: 'مرفوض' },
];

export const ReturnsFilterBar = ({
  activeTab,
  onTabChange,
  tabCounts,
  searchQuery,
  onSearchChange,
  reasonFilter,
  onReasonFilterChange,
  inspectionFilter,
  onInspectionFilterChange,
  onExportCsv,
  onResetFilters,
  hasActiveFilters,
}: ReturnsFilterBarProps) => {
  return (
    <section
      aria-label="فلترة طلبات الإرجاع والضمان"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-4 sm:p-5 space-y-4"
    >
      {/* التبويبات + زر التصدير */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {RETURN_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onTabChange(tab.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#0F6D56] text-white border-[#0F6D56] shadow-sm'
                    : 'bg-[#F8FAFC] text-slate-600 border-slate-200/80 hover:bg-[#F4F8F6] hover:border-[#C7E4D8] hover:text-[#0F6D56]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`min-w-5 h-5 px-1.5 rounded-full text-[10.5px] font-black inline-flex items-center justify-center ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-500 border border-slate-200/70'
                  }`}
                >
                  {tabCounts[tab.key] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="self-start lg:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-[#F4F8F6] hover:border-[#C7E4D8] hover:text-[#0F6D56] text-[12px] font-bold transition-colors cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>تصدير CSV</span>
        </button>
      </div>

      {/* البحث + الفلترين الفريدين (بدون تكرار) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
        <div className="relative sm:col-span-2 lg:col-span-5">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث برقم الإرجاع، رقم الطلب، العميل، أو رقم OEM..."
            className="w-full pr-10 pl-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12.5px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#127A60]"
          />
        </div>

        <select
          value={reasonFilter}
          onChange={(e) =>
            onReasonFilterChange(e.target.value as 'all' | ReturnReasonCategory)
          }
          aria-label="تصفية حسب سبب الإرجاع"
          className="lg:col-span-3 px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-semibold text-slate-700 focus:outline-none focus:border-[#127A60] focus:bg-white"
        >
          <option value="all">سبب الإرجاع: الكل</option>
          {(Object.keys(RETURN_REASON_LABELS) as ReturnReasonCategory[]).map(
            (key) => (
              <option key={key} value={key}>
                {RETURN_REASON_LABELS[key]}
              </option>
            )
          )}
        </select>

        <select
          value={inspectionFilter}
          onChange={(e) =>
            onInspectionFilterChange(e.target.value as 'all' | InspectionDecision)
          }
          aria-label="تصفية حسب قرار الفحص الفني"
          className="lg:col-span-3 px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-semibold text-slate-700 focus:outline-none focus:border-[#127A60] focus:bg-white"
        >
          <option value="all">قرار الفحص الفني: الكل</option>
          <option value="pending">بانتظار الفحص</option>
          <option value="good_restock">سليم (قابل للبيع)</option>
          <option value="damaged_writeoff">تالف / غير قابل للبيع</option>
          <option value="rejected">مرفوض فنياً</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="lg:col-span-1 inline-flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11.5px] font-bold cursor-pointer"
            title="مسح الفلاتر"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="lg:hidden">مسح</span>
          </button>
        )}
      </div>
    </section>
  );
};