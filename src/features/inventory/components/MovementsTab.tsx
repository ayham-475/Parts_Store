'use client';

import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, X } from 'lucide-react';
import { MovementsTable } from './MovementsTable';
import { InventoryMovement } from '../types';

const MOVEMENTS_MOCK: InventoryMovement[] = [
  {
    id: 'MOV-1',
    warehouse: 'الرئيسي',
    type: 'إضافة (توريد)',
    itemName: 'فلتر زيت محرك أصلي',
    itemSku: 'FLT-90915-YZ',
    qtyChange: 50,
    balanceAfter: 50,
    reference: 'PO-204# أمر شراء',
    referenceType: 'po',
    referenceId: '204',
    staffName: 'صالح الهمداني',
    staffRole: 'أمين المستودع',
    date: '2026-05-12',
    time: '09:15 ص',
  },
  {
    id: 'MOV-2',
    warehouse: 'الرئيسي',
    type: 'صرف (مبيعات)',
    itemName: 'بلاطات فرامل أمامي',
    itemSku: 'BRK-04465-TY',
    qtyChange: -20,
    balanceAfter: 120,
    reference: 'طلب مبيعات #SUB-1026-A',
    referenceType: 'order',
    referenceId: 'SUB-1026-A',
    staffName: 'نظام التوجيه الآلي',
    staffRole: 'مبيعات المنصة',
    date: '2026-05-12',
    time: '10:45 ص',
  },
  {
    id: 'MOV-3',
    warehouse: 'الرئيسي',
    type: 'إضافة (توريد)',
    itemName: 'سير محرك خارجي',
    itemSku: 'BLT-90916-02',
    qtyChange: 30,
    balanceAfter: 38,
    reference: 'PO-203# أمر شراء',
    referenceType: 'po',
    referenceId: '203',
    staffName: 'صالح الهمداني',
    staffRole: 'أمين المستودع',
    date: '2026-05-12',
    time: '11:30 ص',
  },
  {
    id: 'MOV-4',
    warehouse: 'الرئيسي',
    type: 'صرف (مبيعات)',
    itemName: 'مساعدات أمامية غاز',
    itemSku: 'SHK-48510-8Z',
    qtyChange: -10,
    balanceAfter: 0,
    reference: 'طلب مبيعات #SUB-1025-B',
    referenceType: 'order',
    referenceId: 'SUB-1025-B',
    staffName: 'نظام التوجيه الآلي',
    staffRole: 'مبيعات المنصة',
    date: '2026-05-12',
    time: '01:20 م',
  },
  {
    id: 'MOV-5',
    warehouse: 'الرئيسي',
    type: 'تسوية جرد',
    itemName: 'بواجي إشعال ليزر',
    itemSku: 'SPK-90919-01',
    qtyChange: -2,
    balanceAfter: 0,
    reference: 'ADJ-88# تسوية جرد',
    referenceType: 'adjustment',
    referenceId: '88',
    staffName: 'أحمد العريفي',
    staffRole: 'مالك المتجر',
    notes: 'تلف العبوة بسبب الرطوبة أثناء التخزين',
    date: '2026-05-12',
    time: '04:10 م',
  },
  {
    id: 'MOV-6',
    warehouse: 'الرئيسي',
    type: 'إضافة (توريد)',
    itemName: 'مضخة مياه محرك',
    itemSku: 'WMP-16100-39',
    qtyChange: 40,
    balanceAfter: 65,
    reference: 'PO-201# أمر شراء',
    referenceType: 'po',
    referenceId: '201',
    staffName: 'صالح الهمداني',
    staffRole: 'أمين المستودع',
    date: '2026-05-11',
    time: '05:00 م',
  },
];

export const MovementsTab = () => {
  const [warehouse, setWarehouse] = useState('الكل');
  const [operationType, setOperationType] = useState('الكل');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filteredMovements = useMemo(() => {
    return MOVEMENTS_MOCK.filter((mov) => {
      const matchWarehouse = warehouse === 'الكل' || mov.warehouse === warehouse;
      const matchType = operationType === 'الكل' || mov.type === operationType;
      const matchDateFrom = !dateFrom || mov.date >= dateFrom;
      const matchDateTo = !dateTo || mov.date <= dateTo;
      const q = search.trim().toLowerCase();
      const matchSearch =
        q === '' ||
        mov.itemName.toLowerCase().includes(q) ||
        mov.itemSku.toLowerCase().includes(q) ||
        mov.staffName.toLowerCase().includes(q) ||
        mov.reference.toLowerCase().includes(q);

      return matchWarehouse && matchType && matchDateFrom && matchDateTo && matchSearch;
    });
  }, [warehouse, operationType, search, dateFrom, dateTo]);

  const hasFilters =
    warehouse !== 'الكل' || operationType !== 'الكل' || search !== '' || dateFrom !== '' || dateTo !== '';

  const resetAll = () => {
    setWarehouse('الكل');
    setOperationType('الكل');
    setSearch('');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div className="space-y-3.5 sm:space-y-4" dir="rtl">
      {/* شريط فلاتر سجل الحركات المتجاوب */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-2.5 sm:p-3 flex flex-col lg:flex-row lg:items-center gap-2.5 shadow-2xs">
        {/* حقل البحث */}
        <div className="flex-1 min-w-0 relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="تصفية بالصنف، SKU، رقم المرجع، أو الموظف..."
            className="w-full h-10 pr-9 pl-4 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[12px] font-bold text-slate-700"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
        </div>

        {/* الفلاتر والتواريخ */}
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

          <label className="flex items-center justify-between gap-1.5 bg-[#F8FAFC] border border-slate-200 rounded-xl px-2.5 h-10">
            <span className="text-[10.5px] font-bold text-slate-400 shrink-0">من:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="bg-transparent text-[11px] font-black text-[#0F172A] outline-none w-full min-w-0"
            />
          </label>

          <label className="flex items-center justify-between gap-1.5 bg-[#F8FAFC] border border-slate-200 rounded-xl px-2.5 h-10">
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
              onClick={resetAll}
              className="col-span-2 sm:col-span-1 h-10 px-3.5 bg-red-50 text-red-600 border border-red-200 rounded-xl text-[12px] font-black flex items-center justify-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>مسح</span>
            </button>
          )}
        </div>
      </div>

      <MovementsTable movements={filteredMovements} />
    </div>
  );
};