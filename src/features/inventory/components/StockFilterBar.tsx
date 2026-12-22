'use client';

import React from 'react';
import { Search, RotateCcw, Plus, Download, X } from 'lucide-react';
import type { StockStatus } from '../data/inventoryMockData';

export type StockStatusFilter = 'all' | StockStatus;
export type StockSortOption =
  | 'qty_desc'
  | 'qty_asc'
  | 'reserved_desc'
  | 'name_asc';

interface StockFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  statusFilter: StockStatusFilter;
  onStatusChange: (status: StockStatusFilter) => void;
  categoryFilter: string;
  onCategoryChange: (cat: string) => void;
  brandFilter: string;
  onBrandChange: (brand: string) => void;
  shelfFilter: string;
  onShelfChange: (shelf: string) => void;
  sortBy: StockSortOption;
  onSortChange: (sort: StockSortOption) => void;
  categories: string[];
  brands: string[];
  shelves: string[];
  counts: {
    all: number;
    available: number;
    low: number;
    out: number;
  };
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export const StockFilterBar = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  categoryFilter,
  onCategoryChange,
  brandFilter,
  onBrandChange,
  shelfFilter,
  onShelfChange,
  sortBy,
  onSortChange,
  categories,
  brands,
  shelves,
  counts,
  hasActiveFilters,
  onResetFilters,
}: StockFilterBarProps) => {
  const statusTabs: {
    id: StockStatusFilter;
    label: string;
    count: number;
    activeClass: string;
    idleClass: string;
  }[] = [
    {
      id: 'all',
      label: 'الكل',
      count: counts.all,
      activeClass: 'bg-[#E5F4ED] text-[#0B5341] border-[#A7D8C5]',
      idleClass: 'bg-[#F8FAFB] text-slate-600 border-slate-200/80 hover:bg-slate-100',
    },
    {
      id: 'available',
      label: 'متوفر',
      count: counts.available,
      activeClass: 'bg-[#E5F4ED] text-[#0D6B54] border-[#9CD6BE]',
      idleClass: 'bg-[#F8FAFB] text-slate-600 border-slate-200/80 hover:bg-[#EDF7F3]',
    },
    {
      id: 'low',
      label: 'منخفض',
      count: counts.low,
      activeClass: 'bg-amber-100 text-amber-800 border-amber-300',
      idleClass: 'bg-amber-50/70 text-amber-700 border-amber-200/60 hover:bg-amber-100/70',
    },
    {
      id: 'out',
      label: 'نافد',
      count: counts.out,
      activeClass: 'bg-rose-100 text-rose-800 border-rose-300',
      idleClass: 'bg-rose-50/70 text-rose-600 border-rose-200/60 hover:bg-rose-100/70',
    },
  ];

  return (
    <section
      aria-label="فلاتر البحث والأرصدة"
      className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4"
    >
      {/* الصف العلوي داخل شريط الفلترة: شرائح الحالة + البحث + أزرار سريعة */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        {/* شرائح حالة التوفر */}
        <div className="flex flex-wrap items-center gap-2">
          {statusTabs.map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onStatusChange(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold border transition-all cursor-pointer ${
                  isActive
                    ? `${tab.activeClass} ring-2 ring-[#0F6D56]/10`
                    : tab.idleClass
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[11px] font-black opacity-90">
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>

        {/* البحث السريع + أزرار الإجراءات */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[230px] sm:w-[290px]">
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

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200/90 text-[12px] font-bold text-slate-700 hover:bg-[#F4F8F6] hover:border-[#C7E4D8] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>تصدير الجرد</span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-l from-[#127A60] to-[#0C5A47] hover:from-[#148A6D] hover:to-[#0E6852] text-white text-[12px] font-bold shadow-sm shadow-[#0F6D56]/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>توريد سريع للمخزون</span>
          </button>
        </div>
      </div>

      {/* الصف السفلي: القوائم المنسدلة للفلترة والفرز */}
      <div className="pt-3.5 border-t border-slate-100 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* التصنيف */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-400 pr-1">
              التصنيف:
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="min-w-[140px] px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-bold text-slate-700 focus:outline-none focus:bg-white focus:border-[#127A60] cursor-pointer"
            >
              <option value="all">الكل</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* الماركة */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-400 pr-1">
              الماركة:
            </label>
            <select
              value={brandFilter}
              onChange={(e) => onBrandChange(e.target.value)}
              className="min-w-[120px] px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-bold text-slate-700 focus:outline-none focus:bg-white focus:border-[#127A60] cursor-pointer"
            >
              <option value="all">الكل</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          {/* موقع الرف */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-400 pr-1">
              موقع الرف:
            </label>
            <select
              value={shelfFilter}
              onChange={(e) => onShelfChange(e.target.value)}
              className="min-w-[120px] px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-bold text-slate-700 focus:outline-none focus:bg-white focus:border-[#127A60] cursor-pointer"
            >
              <option value="all">الكل</option>
              {shelves.map((shelf) => (
                <option key={shelf} value={shelf}>
                  {shelf}
                </option>
              ))}
            </select>
          </div>

          {/* الفرز */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-bold text-slate-400 pr-1">
              فرز حسب:
            </label>
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as StockSortOption)}
              className="min-w-[140px] px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-[12px] font-bold text-slate-700 focus:outline-none focus:bg-white focus:border-[#127A60] cursor-pointer"
            >
              <option value="qty_desc">الأكثر كمية</option>
              <option value="qty_asc">الأقل كمية</option>
              <option value="reserved_desc">الأكثر حجزاً</option>
              <option value="name_asc">الاسم (أ - ي)</option>
            </select>
          </div>
        </div>

        {/* زر إعادة ضبط الفلاتر */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/70 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط الفلاتر</span>
          </button>
        )}
      </div>
    </section>
  );
};