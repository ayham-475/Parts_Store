'use client';

import React from 'react';
import { Search, ChevronDown, Calendar, RotateCcw } from 'lucide-react';

interface LedgerFilterBarProps {
  selectedCategory: string;
  onCategoryChange: (val: string) => void;
  selectedDirection: string;
  onDirectionChange: (val: string) => void;
  selectedGateway: string;
  onGatewayChange: (val: string) => void;
  gatewayOptions?: string[];
  dateRange: string;
  onDateRangeChange: (val: string) => void;
  referenceQuery: string;
  onReferenceQueryChange: (val: string) => void;
  onResetFilters?: () => void;
}

const DEFAULT_GATEWAYS = [
  'محفظة الضمان (Escrow)',
  'بنك الكريمي',
  'محفظة جوالي',
  'محفظة ون كاش (OneCash)',
  'محفظة فلوسك',
];

export const LedgerFilterBar = ({
  selectedCategory,
  onCategoryChange,
  selectedDirection,
  onDirectionChange,
  selectedGateway,
  onGatewayChange,
  gatewayOptions = DEFAULT_GATEWAYS,
  dateRange,
  onDateRangeChange,
  referenceQuery,
  onReferenceQueryChange,
  onResetFilters,
}: LedgerFilterBarProps) => {
  const hasActiveFilters =
    selectedCategory !== 'ALL' ||
    selectedDirection !== 'ALL' ||
    selectedGateway !== 'ALL' ||
    dateRange.trim() !== '' ||
    referenceQuery.trim() !== '';

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 p-3 flex flex-wrap items-center gap-3 shadow-2xs"
      dir="rtl"
    >
      {/* 1. نوع العملية (transaction_type) */}
      <div className="relative min-w-[185px]">
        <select
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full h-10 appearance-none bg-white border border-slate-200 rounded-xl pr-3.5 pl-8 text-[12px] font-black text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
        >
          <option value="ALL">النوع: كل المعاملات</option>
          <option value="escrow_release">تحرير مبيعات من الضمان</option>
          <option value="order_escrow_in">إيداع مبيعات في الضمان</option>
          <option value="commission_deduction">خصم عمولة المنصة</option>
          <option value="payout_lock">حجز رصيد لطلب سحب</option>
          <option value="payout_completed">صرف حوالة سحب أرباح</option>
          <option value="cancellation_compensation">تعويض إلغاء وتجهيز</option>
          <option value="return_deduction">خصم تسوية مرتجع</option>
        </select>
        <ChevronDown className="w-4 h-4 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
      </div>

      {/* 2. الاتجاه المحاسبي (flow_direction) */}
      <div className="relative min-w-[160px]">
        <select
          value={selectedDirection}
          onChange={(e) => onDirectionChange(e.target.value)}
          className="w-full h-10 appearance-none bg-white border border-slate-200 rounded-xl pr-3.5 pl-8 text-[12px] font-black text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
        >
          <option value="ALL">الاتجاه: وارد وصادر</option>
          <option value="CREDIT">وارد فقط (+ CREDIT)</option>
          <option value="DEBIT">صادر فقط (- DEBIT)</option>
        </select>
        <ChevronDown className="w-4 h-4 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
      </div>

      {/* 3. قناة التسوية (gateway_name) */}
      <div className="relative min-w-[175px]">
        <select
          value={selectedGateway}
          onChange={(e) => onGatewayChange(e.target.value)}
          className="w-full h-10 appearance-none bg-white border border-slate-200 rounded-xl pr-3.5 pl-8 text-[12px] font-black text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
        >
          <option value="ALL">البوابة: جميع القنوات</option>
          {gatewayOptions.map((gw) => (
            <option key={gw} value={gw}>
              {gw}
            </option>
          ))}
        </select>
        <ChevronDown className="w-4 h-4 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
      </div>

      {/* 4. فلترة بالتاريخ */}
      <div className="relative min-w-[175px]">
        <input
          type="date"
          value={dateRange}
          onChange={(e) => onDateRangeChange(e.target.value)}
          className="w-full h-10 pl-9 pr-3.5 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-[12px] font-black text-[#0F172A]"
          dir="ltr"
        />
        <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
      </div>

      {/* 5. البحث برقم القيد أو مرجع البوابة (trx_number / gateway_reference) */}
      <div className="flex-1 min-w-[210px] relative">
        <input
          type="text"
          value={referenceQuery}
          onChange={(e) => onReferenceQueryChange(e.target.value)}
          placeholder="ابحث برقم القيد TRX أو المرجع ESC/ONC..."
          className="w-full h-10 pr-9 pl-4 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[12px] font-bold text-slate-700 transition-all"
        />
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
      </div>

      {hasActiveFilters && onResetFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="h-10 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11.5px] font-black flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>إعادة ضبط</span>
        </button>
      )}
    </div>
  );
};