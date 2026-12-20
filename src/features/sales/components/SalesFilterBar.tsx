'use client';

import React from 'react';
import { Search, ChevronDown } from 'lucide-react';

interface SalesFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedChannel: string;
  onChannelChange: (val: string) => void;
  selectedCategory: string;
  onCategoryChange: (val: string) => void;
}

export const SalesFilterBar = ({
  searchQuery,
  onSearchChange,
  selectedChannel,
  onChannelChange,
  selectedCategory,
  onCategoryChange,
}: SalesFilterBarProps) => {
  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 p-3.5 flex flex-wrap items-center gap-3 shadow-2xs"
      dir="rtl"
    >
      {/* حقل البحث */}
      <div className="flex-1 min-w-[240px] relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ابحث برقم الفاتورة (#INV)، رقم الطلب، أو اسم العميل / الورشة..."
          className="w-full h-10 pr-10 pl-4 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[12.5px] font-bold text-slate-700 transition-all"
        />
        <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
      </div>

      {/* فلتر قناة البيع */}
      <div className="relative min-w-[170px]">
        <select
          value={selectedChannel}
          onChange={(e) => onChannelChange(e.target.value)}
          className="w-full h-10 appearance-none bg-white border border-slate-200 rounded-xl pr-3.5 pl-8 text-[12px] font-black text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
        >
          <option value="ALL">القناة: جميع قنوات البيع</option>
          <option value="تسعيرة شاصي (Quote)">تسعيرة شاصي (Quote)</option>
          <option value="ورشة معتمدة (B2B)">ورشة معتمدة (B2B)</option>
          <option value="طلب مباشر">طلب مباشر</option>
          <option value="مبيعات المعرض (POS)">مبيعات المعرض (POS)</option>
        </select>
        <ChevronDown className="w-4 h-4 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
      </div>

      {/* فلتر نوع القطع */}
      <div className="relative min-w-[165px]">
        <select
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full h-10 appearance-none bg-white border border-slate-200 rounded-xl pr-3.5 pl-8 text-[12px] font-black text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
        >
          <option value="ALL">القطع: جميع التصنيفات</option>
          <option value="أصلي وكالة (OEM)">أصلي وكالة (OEM)</option>
          <option value="تجاري / بديل معتمد">تجاري / بديل معتمد</option>
          <option value="تشليح / مستعمل">تشليح / مستعمل</option>
        </select>
        <ChevronDown className="w-4 h-4 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
      </div>

      {/* زر إعادة الضبط */}
      <button
        type="button"
        onClick={() => {
          onSearchChange('');
          onChannelChange('ALL');
          onCategoryChange('ALL');
        }}
        className="h-10 px-5 bg-[#EFF6FF] hover:bg-blue-100 text-[#0057FF] border border-blue-200 rounded-xl text-[12px] font-black transition-colors cursor-pointer"
      >
        عرض الكل
      </button>
    </div>
  );
};