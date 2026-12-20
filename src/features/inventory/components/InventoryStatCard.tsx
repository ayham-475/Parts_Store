'use client';

import React from 'react';
import { InventorySummaryStats } from '../types';

interface StatCardItemProps {
  title: string;
  value: string;
  unit: string;
  indicatorColor: string;
  valueColor: string;
  titleColor?: string;
  borderColor?: string;
  isActive?: boolean;
  onClick?: () => void;
}

export const InventoryStatCard = ({
  title,
  value,
  unit,
  indicatorColor,
  valueColor,
  titleColor = 'text-slate-600',
  borderColor = 'border-slate-200/90',
  isActive = false,
  onClick,
}: StatCardItemProps) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full text-right bg-white rounded-2xl border p-3 sm:p-4 flex items-center justify-between shadow-2xs transition-all cursor-pointer active:scale-[0.98] ${
      isActive ? 'ring-2 ring-[#0057FF] border-[#0057FF]' : `${borderColor} hover:border-slate-300`
    }`}
  >
    <div className="flex-1 min-w-0 pl-2">
      <p className={`text-[11px] sm:text-[12px] font-extrabold ${titleColor} mb-1 truncate`}>
        {title}
      </p>
      <div className="flex items-baseline gap-1">
        <span className={`text-[19px] sm:text-[24px] font-black leading-none ${valueColor}`}>
          {value}
        </span>
        <span className={`text-[10.5px] sm:text-[12px] font-bold ${valueColor} opacity-80`}>
          {unit}
        </span>
      </div>
    </div>
    <div className={`w-1.5 h-9 sm:h-12 rounded-full ${indicatorColor} shrink-0`} />
  </button>
);

interface InventoryStatsGridProps {
  stats: InventorySummaryStats;
  activeStatus?: string;
  onSelectStatus?: (status: string) => void;
}

export const InventoryStatsGrid = ({
  stats,
  activeStatus = 'الكل',
  onSelectStatus,
}: InventoryStatsGridProps) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4" dir="rtl">
    <InventoryStatCard
      title="إجمالي الأصناف المسجلة"
      value={stats.totalItems.toLocaleString()}
      unit="صنف"
      indicatorColor="bg-[#0057FF]"
      valueColor="text-[#0F172A]"
      isActive={activeStatus === 'الكل'}
      onClick={() => onSelectStatus?.('الكل')}
    />
    <InventoryStatCard
      title="أصناف بحالة ممتازة (متوفر)"
      value={stats.optimalItems.toLocaleString()}
      unit="صنف"
      indicatorColor="bg-[#10B981]"
      valueColor="text-[#10B981]"
      isActive={activeStatus === 'متوفر (جيد)'}
      onClick={() => onSelectStatus?.('متوفر (جيد)')}
    />
    <InventoryStatCard
      title="أصناف قاربت على النفاد"
      value={stats.lowStockItems.toLocaleString()}
      unit="صنف"
      indicatorColor="bg-[#F59E0B]"
      valueColor="text-[#D97706]"
      titleColor="text-[#D97706]"
      borderColor="border-amber-200"
      isActive={activeStatus === 'منخفض'}
      onClick={() => onSelectStatus?.('منخفض')}
    />
    <InventoryStatCard
      title="أصناف نافدة (رصيد صفر)"
      value={stats.outOfStockItems.toLocaleString()}
      unit="صنف"
      indicatorColor="bg-[#EF4444]"
      valueColor="text-[#DC2626]"
      titleColor="text-[#DC2626]"
      borderColor="border-red-200"
      isActive={activeStatus === 'نافد تماماً'}
      onClick={() => onSelectStatus?.('نافد تماماً')}
    />
  </div>
);