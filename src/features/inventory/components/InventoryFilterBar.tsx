'use client';

import React from 'react';
import { Search, ChevronDown, X } from 'lucide-react';

interface InventoryFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  warehouseFilter: string;
  onWarehouseChange: (val: string) => void;
  warehouseOptions?: string[];
  categoryFilter: string;
  onCategoryChange: (val: string) => void;
  statusFilter: string;
  onStatusChange: (val: string) => void;
  onReset: () => void;
}

export const InventoryFilterBar = ({
  searchQuery,
  onSearchChange,
  warehouseFilter,
  onWarehouseChange,
  warehouseOptions = ['المستودع الرئيسي', 'مستودع الفرع'],
  categoryFilter,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  onReset,
}: InventoryFilterBarProps) => {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    warehouseFilter !== 'الكل' ||
    categoryFilter !== 'الكل' ||
    statusFilter !== 'الكل';

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 p-2.5 sm:p-3 flex flex-col lg:flex-row lg:items-center gap-2.5 sm:gap-3 shadow-2xs"
      dir="rtl"
    >
      {/* حقل البحث الفوري */}
      <div className="flex-1 min-w-0 relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ابحث بالاسم، رقم القطعة (OEM/SKU)، المصنّع، أو الرف..."
          className="w-full h-10 pr-9 pl-8 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[12px] sm:text-[12.5px] font-bold text-slate-700 transition-all"
        />
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="مسح البحث"
            className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center absolute left-2 top-2.5 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* القوائم المنسدلة: شبكة 2×2 في الهاتف، وصف مرن في التابلت والحاسوب */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex items-center gap-2 sm:gap-2.5 shrink-0">
        <FilterDropdown
          label="المستودع:"
          value={warehouseFilter}
          onChange={onWarehouseChange}
          options={['الكل', ...warehouseOptions]}
        />

        <FilterDropdown
          label="الفئة:"
          value={categoryFilter}
          onChange={onCategoryChange}
          options={['الكل', 'فرامل', 'فلاتر', 'كهرباء', 'سيور وتبريد']}
        />

        <FilterDropdown
          label="الحالة:"
          value={statusFilter}
          onChange={onStatusChange}
          options={[
            'الكل',
            'متوفر (جيد)',
            'منخفض',
            'نافد تماماً',
            'أصناف راكدة (⏳)',
            'مخفي من المتجر',
          ]}
        />

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="col-span-2 sm:col-span-3 lg:col-span-1 h-10 px-3.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-[12px] font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>مسح التصفية</span>
          </button>
        )}
      </div>
    </div>
  );
};

interface FilterDropdownProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
}

const FilterDropdown = ({ label, value, onChange, options }: FilterDropdownProps) => (
  <div className="relative lg:min-w-[155px]">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-10 appearance-none bg-white border border-slate-200 rounded-xl pr-3 pl-7 text-[11.5px] sm:text-[12px] font-black text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer truncate"
    >
      {options.map((opt, idx) => (
        <option key={idx} value={opt}>
          {opt === 'الكل' ? `${label} الكل` : opt}
        </option>
      ))}
    </select>
    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
  </div>
);