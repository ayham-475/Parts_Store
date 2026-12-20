'use client';

import React from 'react';

interface StatCardProps {
  title: string;
  value: string|number;
  unit: string;
  trend?: string;
  bg: string;
  trendColor?: string;
  icon: React.ReactNode;
  hasCoins?: boolean;
}

export const StatCard = ({
  title,
  value,
  unit,
  trend,
  bg,
  trendColor,
  icon,
  hasCoins,
}: StatCardProps) => (
  <div
    className={`${bg} rounded-2xl xl:rounded-[24px] p-3 sm:p-4 xl:p-5 flex flex-col justify-between shadow-2xs border border-black/[0.04] relative w-full min-w-0 h-auto xl:h-[220px] overflow-hidden transition-transform duration-200 sm:hover:-translate-y-1`}
  >
    {/* ================================================================= */}
    {/* 1. تخطيط الهاتف والتابلت (< xl): مدمج، أفقي، وواضح دون هدر مساحة */}
    {/* ================================================================= */}
    <div className="xl:hidden flex flex-col gap-2 z-10">
      {/* السطر العلوي: الأيقونة يميناً + مؤشر النمو يساراً */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/80 flex items-center justify-center shadow-2xs shrink-0 [&>svg]:w-4 [&>svg]:h-4 sm:[&>svg]:w-5 sm:[&>svg]:h-5">
          {icon}
        </div>

        {trend ? (
          <span
            dir="ltr"
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${trendColor}`}
          >
            ↑ {trend}
          </span>
        ) : (
          <span className="text-[10px] font-extrabold text-amber-700 bg-white/80 px-2 py-0.5 rounded-full">
            قابل للسحب
          </span>
        )}
      </div>

      {/* العنوان والرقم في سطر واحد نظيف */}
      <div className="text-right mt-0.5">
        <h3 className="text-[11px] sm:text-[12px] font-bold text-slate-600 leading-tight mb-0.5">
          {title}
        </h3>
        <div className="flex items-baseline gap-1 flex-wrap">
          <span
            dir="ltr"
            className="text-[16px] sm:text-[20px] font-black text-[#0F172A] tracking-tight leading-none"
          >
            {value.toLocaleString()}
          </span>
          <span className="text-[10px] sm:text-[11px] font-extrabold text-slate-500">
            {unit === 'ريال يمني' ? 'ر.ي' : unit}
          </span>
        </div>
      </div>
    </div>

    {/* ================================================================= */}
    {/* 2. تخطيط الحاسوب الكبير (xl+): التصميم المركزي الكامل            */}
    {/* ================================================================= */}
    <div className="hidden xl:flex flex-col items-center mb-2 z-10">
      <div className="mb-3">{icon}</div>
      <h3 className="text-[13px] font-bold text-slate-800">{title}</h3>
    </div>

    <div className="hidden xl:flex text-center z-10 flex-col items-center">
      <div
        dir="ltr"
        className="text-[26px] font-black text-[#0F172A] mb-1 tracking-tight"
      >
        {value}
      </div>
      <div className="text-[12px] font-bold text-slate-600 mb-4">{unit}</div>

      {trend && (
        <div
          dir="ltr"
          className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-[11px] font-black ${trendColor} mx-auto`}
        >
          ↑ {trend}
        </div>
      )}
    </div>

    {/* رسمة العملات المعدنية تظهر في الحاسوب فقط حتى لا تشوش على أرقام الهاتف */}
    {hasCoins && (
      <div className="hidden xl:flex absolute left-3 bottom-3 items-end gap-0.5 opacity-90 drop-shadow-sm pointer-events-none">
        <div className="flex flex-col-reverse -space-y-1.5 space-y-reverse">
          <div className="w-[18px] h-[6px] bg-[#FBBF24] rounded-full border border-[#D97706] z-[3]" />
          <div className="w-[18px] h-[6px] bg-[#FCD34D] rounded-full border border-[#D97706] z-[2]" />
        </div>
        <div className="flex flex-col-reverse -space-y-1.5 space-y-reverse">
          <div className="w-[18px] h-[6px] bg-[#FBBF24] rounded-full border border-[#D97706] z-[4]" />
          <div className="w-[18px] h-[6px] bg-[#FCD34D] rounded-full border border-[#D97706] z-[3]" />
          <div className="w-[18px] h-[6px] bg-[#FDE047] rounded-full border border-[#D97706] z-[2]" />
        </div>
        <div className="flex flex-col-reverse -space-y-1.5 space-y-reverse">
          <div className="w-[18px] h-[6px] bg-[#FBBF24] rounded-full border border-[#D97706] z-[5]" />
          <div className="w-[18px] h-[6px] bg-[#FCD34D] rounded-full border border-[#D97706] z-[4]" />
          <div className="w-[18px] h-[6px] bg-[#FDE047] rounded-full border border-[#D97706] z-[3]" />
          <div className="w-[18px] h-[6px] bg-[#FEF08A] rounded-full border border-[#D97706] z-[2]" />
        </div>
      </div>
    )}
  </div>
);