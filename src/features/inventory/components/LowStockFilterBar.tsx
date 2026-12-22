'use client';

import React from 'react';
import { Search, Plus, Download, RotateCcw, X } from 'lucide-react';

export type LowStockPriorityFilter = 'all' | 'out' | 'low';
export type LowStockSortOption = 'critical_first' | 'qty_asc' | 'need_desc';

interface LowStockFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  priorityFilter: LowStockPriorityFilter;
  onPriorityChange: (val: LowStockPriorityFilter) => void;
  categoryFilter: string;
  onCategoryChange: (val: string) => void;
  brandFilter: string;
  onBrandChange: (val: string) => void;
  sortBy: LowStockSortOption;
  onSortChange: (val: LowStockSortOption) => void;
  categories: string[];
  brands: string[];
  counts: { all: number; out: number; low: number };
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export const LowStockFilterBar = ({
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  categoryFilter,
  onCategoryChange,
  brandFilter,
  onBrandChange,
  sortBy,
  onSortChange,
  categories,
  brands,
  counts,
  hasActiveFilters,
  onResetFilters,
}: LowStockFilterBarProps) => {
  return (
    <section
      aria-label="فلاتر تنبيهات النواقص"
      className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4"
    >
      {/* الصف العلوي: شرائح الأولوية + أزرار التوريد */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onPriorityChange('all')}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold border transition-all cursor-pointer ${
              priorityFilter === 'all'
                ? 'bg-[#E5F4ED] text-[#0B5341] border-[#A7D8C5] ring-2 ring-[#0F6D56]/10'
                : 'bg-[#F8FAFB] text-slate-600 border-slate-200/80 hover:bg-slate-100'
            }`}
          >
            كل النواقص ({counts.all})
          </button>

          <button
            type="button"
            onClick={() => onPriorityChange('out')}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold border transition-all cursor-pointer ${
              priorityFilter === 'out'
                ? 'bg-rose-100 text-rose-800 border-rose-300 ring-2 ring-rose-500/10'
                : 'bg-rose-50/70 text-rose-600 border-rose-200/60 hover:bg-rose-100/70'
            }`}
          >
            نافد تماماً - حرج ({counts.out})
          </button>

          <button
            type="button"
            onClick={() => onPriorityChange('low')}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold border transition-all cursor-pointer ${
              priorityFilter === 'low'
                ? 'bg-amber-100 text-amber-800 border-amber-300 ring-2 ring-amber-500/10'
                : 'bg-amber-50/70 text-amber-700 border-amber-200/60 hover:bg-amber-100/70'
            }`}
          >
            منخفض - تحذير ({counts.low})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200/90 text-[12px] font-bold text-slate-700 hover:bg-[#F4F8F6] hover:border-[#C7E4D8] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>تصدير قائمة النواقص</span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-l from-[#127A60] to-[#0C5A47] hover:from-[#148A6D] hover:to-[#0E6852] text-white text-[12px] font-bold shadow-sm shadow-[#0F6D56]/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>إنشاء أمر توريد جماعي</span>
          </button>
        </div>
      </div>

      {/* الصف السفلي: البحث + القوائم المنسدلة */}
      <div className="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[230px] max-w-[340px]">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث باسم القطعة، رقم OEM، SKU، أو الرف..."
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

          <select
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="min-w-[140px] px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-bold text-slate-700 focus:outline-none focus:bg-white focus:border-[#127A60] cursor-pointer"
          >
            <option value="all">كل التصنيفات</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={brandFilter}
            onChange={(e) => onBrandChange(e.target.value)}
            className="min-w-[125px] px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-bold text-slate-700 focus:outline-none focus:bg-white focus:border-[#127A60] cursor-pointer"
          >
            <option value="all">كل الماركات</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) =>
              onSortChange(e.target.value as LowStockSortOption)
            }
            className="min-w-[145px] px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-bold text-slate-700 focus:outline-none focus:bg-white focus:border-[#127A60] cursor-pointer"
          >
            <option value="critical_first">الأكثر حرجاً أولاً</option>
            <option value="qty_asc">الأقل توفراً</option>
            <option value="need_desc">الأعلى احتياجاً للتوريد</option>
          </select>
        </div>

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
      </div>
    </section>
  );
};