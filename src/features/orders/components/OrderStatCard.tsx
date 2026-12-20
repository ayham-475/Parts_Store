'use client';

import React from 'react';

interface OrderStatCardProps {
  title: string;
  value: number;
  unit: string;
  percentage?: string;
  subtext?: string;
  subBadge?: { label: string; bg: string; text: string };
  isActive?: boolean;
  borderColor: string;
  dotColor: string;
  onClick?: () => void;
}

export const OrderStatCard = ({
  title,
  value,
  unit,
  percentage,
  subtext,
  subBadge,
  isActive,
  borderColor,
  dotColor,
  onClick,
}: OrderStatCardProps) => (
  <button
    type="button"
    onClick={onClick}
    className={`text-right min-w-[144px] sm:min-w-0 w-full shrink-0 snap-start p-3 sm:p-4 rounded-2xl border-2 flex flex-col justify-between relative cursor-pointer transition-all active:scale-[0.98] ${
      isActive
        ? `bg-white ${borderColor} shadow-md shadow-slate-900/5`
        : 'bg-white border-slate-100 hover:border-slate-200 shadow-2xs'
    }`}
  >
    {percentage && (
      <div
        dir="ltr"
        className={`absolute left-3 top-3 text-[10px] sm:text-[11px] font-black px-2 py-0.5 rounded-md ${
          isActive
            ? 'text-blue-600 bg-blue-50'
            : 'text-slate-500 bg-slate-100'
        }`}
      >
        {percentage}
      </div>
    )}

    <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3 pl-10">
      <span className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0 ${dotColor}`} />
      <h3
        className={`text-[12px] sm:text-[13px] font-extrabold truncate ${
          isActive ? 'text-[#0F172A]' : 'text-slate-600'
        }`}
      >
        {title}
      </h3>
    </div>

    <div className="flex items-baseline gap-1 mb-1.5 sm:mb-2">
      <span className="text-xl sm:text-2xl font-black text-[#0F172A] leading-none">
        {value}
      </span>
      <span className="text-[11px] sm:text-xs font-bold text-slate-500">
        {unit}
      </span>
    </div>

    <div className="flex items-center gap-2 text-[10.5px] sm:text-[11px] font-bold">
      {subtext && (
        <span className={isActive ? 'text-blue-600' : 'text-slate-400'}>
          {subtext}
        </span>
      )}
      {subBadge && (
        <span className={`px-2 py-0.5 rounded-md ${subBadge.bg} ${subBadge.text}`}>
          {subBadge.label}
        </span>
      )}
    </div>
  </button>
);