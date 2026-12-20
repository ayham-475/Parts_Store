'use client';

import React from 'react';
import {
  CheckCircle2,
  Package,
  Search,
  Truck,
  Wallet,
} from 'lucide-react';
import { BuyerOrderFilterTab } from '../buyerOrders.types';

interface BuyerOrdersStatsBarProps {
  totalOrdersCount: number;
  activeShipmentsCount: number;
  deliveredOrdersCount: number;
  totalSpentYer: number;
  activeTab: BuyerOrderFilterTab;
  searchQuery: string;
  onSelectTab: (tab: BuyerOrderFilterTab) => void;
  onSearchChange: (q: string) => void;
}

export default function BuyerOrdersStatsBar({
  totalOrdersCount,
  activeShipmentsCount,
  deliveredOrdersCount,
  totalSpentYer,
  activeTab,
  searchQuery,
  onSelectTab,
  onSearchChange,
}: BuyerOrdersStatsBarProps) {
  const filterTabs: { id: BuyerOrderFilterTab; label: string }[] = [
    { id: 'all', label: 'جميع الطلبات' },
    { id: 'active', label: 'قيد التجهيز' },
    { id: 'shipped', label: 'تم الشحن' },
    { id: 'delivered', label: 'تم التسليم' },
    { id: 'cancelled', label: 'ملغاة' },
  ];

  return (
    <div className="space-y-4">
      {/* بطاقات المؤشرات */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1.5">
            <span>إجمالي الفواتير</span>
            <Package className="w-4 h-4 text-[#0057FF]" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totalOrdersCount}</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1.5">
            <span>شحنات قيد التنفيذ</span>
            <Truck className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-black text-indigo-700">
            {activeShipmentsCount}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1.5">
            <span>طلبات مكتملة</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700">
            {deliveredOrdersCount}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1.5">
            <span>إجمالي قيمة الطلبات</span>
            <Wallet className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-lg sm:text-xl font-black text-slate-900">
            {totalSpentYer.toLocaleString()}{' '}
            <span className="text-xs font-bold text-slate-500">ر.ي</span>
          </p>
        </div>
      </div>

      {/* شريط البحث وتبويبات الحالة */}
      <div className="rounded-2xl bg-white border border-slate-200 p-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث برقم الطلب، رقم البوليصة، اسم القطعة، أو OEM..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white pr-10 pl-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#0057FF]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {filterTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-[#0A1128] text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}