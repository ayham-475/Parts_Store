'use client';

import React from 'react';
import {
  TrendingUp,
  Package,
  Lock,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { STOCK_KPI_SUMMARY } from '../data/inventoryMockData';

export const StockKpiCards = () => {
  return (
    <section
      aria-label="مؤشرات أرصدة المستودع"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {/* 1. البطاقة المميزة: إجمالي الوحدات بالمستودع */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F765D] via-[#0E6B54] to-[#0A4E3D] p-5 text-white shadow-lg shadow-[#0F6D56]/20 border border-[#198E72]/40 flex flex-col justify-between min-h-[146px]">
        <div className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-emerald-300/15 blur-2xl" />

        <div className="flex items-start justify-between gap-2 relative z-10">
          <p className="text-[12.5px] font-bold text-emerald-100/95">
            إجمالي الوحدات بالمستودع
          </p>
          <span className="w-8 h-8 rounded-xl bg-white/15 border border-white/15 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4 text-emerald-100" />
          </span>
        </div>

        <div className="flex items-end justify-between gap-2 my-2 relative z-10">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[26px] font-black tracking-tight leading-none">
              {STOCK_KPI_SUMMARY.totalUnits}
            </span>
            <span className="text-[14px] font-bold text-emerald-100/90">
              قطعة
            </span>
          </div>

          {/* منحنى نمو مصغر */}
          <svg
            viewBox="0 0 88 32"
            className="w-20 h-8 shrink-0 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="stockSpark" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#A7F3D0" stopOpacity="1" />
              </linearGradient>
            </defs>
            <path
              d="M2 26 C 14 23, 20 15, 32 17 C 44 19, 50 22, 62 10 C 72 3, 79 6, 86 2"
              fill="none"
              stroke="url(#stockSpark)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="86" cy="2" r="3" fill="#A7F3D0" />
          </svg>
        </div>

        <div className="flex items-center gap-2 relative z-10">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/15 border border-white/15 text-[11px] font-extrabold text-emerald-100">
            {STOCK_KPI_SUMMARY.growthBadge}
          </span>
          <span className="text-[11px] text-emerald-100/80 font-medium">
            {STOCK_KPI_SUMMARY.growthText}
          </span>
        </div>
      </div>

      {/* 2. المتاح الفعلي للبيع */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(15,109,86,0.07)] hover:border-[#C7E4D8] transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            المتاح الفعلي للبيع
          </p>
          <span className="w-9 h-9 rounded-xl bg-[#E6F5EE] border border-[#C7E4D8] text-[#0F6D56] flex items-center justify-center shrink-0">
            <Package className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[26px] font-black text-[#0F6D56] leading-none">
            {STOCK_KPI_SUMMARY.availableUnits}
          </span>
          <span className="text-[15px] font-extrabold text-[#0F172A]">
            قطعة
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E6F5EE] text-[#0D6B54] text-[11px] font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>جاهز للطلب</span>
          </span>
        </div>
      </div>

      {/* 3. المحجوز للطلبات */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(59,130,246,0.08)] hover:border-blue-200 transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            المحجوز للطلبات
          </p>
          <span className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[26px] font-black text-blue-600 leading-none">
            {STOCK_KPI_SUMMARY.reservedUnits}
          </span>
          <span className="text-[15px] font-extrabold text-[#0F172A]">
            قطعة
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-[11px] font-bold">
            <Lock className="w-3 h-3" />
            <span>محجوز للعملاء</span>
          </span>
        </div>
      </div>

      {/* 4. قطع منخفضة أو نافدة */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(245,158,11,0.10)] hover:border-amber-200 transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            قطع منخفضة أو نافدة
          </p>
          <span className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </span>
        </div>

        <div className="my-2">
          <p className="text-[18px] font-black text-[#0F172A] leading-snug">
            <span className="text-amber-600">{STOCK_KPI_SUMMARY.lowCount}</span>{' '}
            <span className="text-[15px]">منخفض</span>{' '}
            <span className="text-slate-300 font-normal mx-1">/</span>{' '}
            <span className="text-rose-600">{STOCK_KPI_SUMMARY.outCount}</span>{' '}
            <span className="text-[15px]">نافد</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-[11px] font-bold">
            <AlertTriangle className="w-3 h-3" />
            <span>يتطلب تزويد</span>
          </span>
        </div>
      </div>
    </section>
  );
};