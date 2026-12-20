'use client';

import React, { useState } from 'react';
import { Search, ChevronDown, X } from 'lucide-react';

interface MovementsFilterBarProps {
  warehouse?: string;
  onWarehouseChange?: (val: string) => void;
  search?: string;
  onSearchChange?: (val: string) => void;
  operationType?: string;
  onOperationTypeChange?: (val: string) => void;
  dateFrom?: string;
  onDateFromChange?: (val: string) => void;
  dateTo?: string;
  onDateToChange?: (val: string) => void;
  onReset?: () => void;
}

export const MovementsFilterBar = (props: MovementsFilterBarProps) => {
  const [localWarehouse, setLocalWarehouse] = useState('الكل');
  const [localSearch, setLocalSearch] = useState('');
  const [localOp, setLocalOp] = useState('الكل');
  const [localFrom, setLocalFrom] = useState('');
  const [localTo, setLocalTo] = useState('');

  const warehouse = props.warehouse ?? localWarehouse;
  const setWarehouse = props.onWarehouseChange ?? setLocalWarehouse;
  const search = props.search ?? localSearch;
  const setSearch = props.onSearchChange ?? setLocalSearch;
  const operationType = props.operationType ?? localOp;
  const setOperationType = props.onOperationTypeChange ?? setLocalOp;
  const dateFrom = props.dateFrom ?? localFrom;
  const setDateFrom = props.onDateFromChange ?? setLocalFrom;
  const dateTo = props.dateTo ?? localTo;
  const setDateTo = props.onDateToChange ?? setLocalTo;

  const hasFilters =
    warehouse !== 'الكل' ||
    operationType !== 'الكل' ||
    search.trim() !== '' ||
    dateFrom !== '' ||
    dateTo !== '';

  const handleReset = () => {
    if (props.onReset) return props.onReset();
    setWarehouse('الكل');
    setSearch('');
    setOperationType('الكل');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 p-2.5 sm:p-3 flex flex-col lg:flex-row lg:items-center gap-2.5 shadow-2xs"
      dir="rtl"
    >
      {/* حقل البحث */}
      <div className="flex-1 min-w-0 relative">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="تصفية بالصنف، SKU، رقم المرجع، أو الموظف..."
          className="w-full h-10 pr-9 pl-8 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[12px] font-bold text-slate-700 transition-all"
        />
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="مسح البحث"
            className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center absolute left-2 top-2.5 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* الفلاتر والتواريخ: شبكة 2×2 في الجوال، وصف واحد في التابلت والحاسوب */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
        <div className="relative sm:min-w-[145px]">
          <select
            aria-label="المستودع"
            value={warehouse}
            onChange={(e) => setWarehouse(e.target.value)}
            className="w-full h-10 appearance-none bg-[#F8FAFC] border border-slate-200 rounded-xl pr-3 pl-7 text-[11.5px] sm:text-[12px] font-black text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
          >
            <option value="الكل">المستودع: الكل</option>
            <option value="الرئيسي">المستودع: الرئيسي</option>
            <option value="الفرع">المستودع: الفرع</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
        </div>

        <div className="relative sm:min-w-[145px]">
          <select
            aria-label="نوع العملية"
            value={operationType}
            onChange={(e) => setOperationType(e.target.value)}
            className="w-full h-10 appearance-none bg-[#F8FAFC] border border-slate-200 rounded-xl pr-3 pl-7 text-[11.5px] sm:text-[12px] font-black text-slate-700 outline-none focus:border-[#0057FF] cursor-pointer"
          >
            <option value="الكل">العملية: الكل</option>
            <option value="إضافة (توريد)">إضافة (توريد)</option>
            <option value="صرف (مبيعات)">صرف (مبيعات)</option>
            <option value="تسوية جرد">تسوية جرد</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
        </div>

        <label className="flex items-center gap-1.5 bg-[#F8FAFC] border border-slate-200 rounded-xl px-2.5 h-10">
          <span className="text-[10.5px] font-bold text-slate-400 shrink-0">من:</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="bg-transparent text-[11px] font-black text-[#0F172A] outline-none w-full min-w-0"
          />
        </label>

        <label className="flex items-center gap-1.5 bg-[#F8FAFC] border border-slate-200 rounded-xl px-2.5 h-10">
          <span className="text-[10.5px] font-bold text-slate-400 shrink-0">إلى:</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="bg-transparent text-[11px] font-black text-[#0F172A] outline-none w-full min-w-0"
          />
        </label>

        {hasFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="col-span-2 sm:col-span-1 h-10 px-3.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-[12px] font-black flex items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>مسح</span>
          </button>
        )}
      </div>
    </div>
  );
};