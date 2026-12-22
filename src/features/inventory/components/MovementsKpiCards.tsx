'use client';

import React from 'react';
import {
  TrendingUp,
  Package,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { MOVEMENTS_KPI_SUMMARY } from '../data/inventoryMockData';

export const MovementsKpiCards = () => {
  return (
    <section
      aria-label="ملخص حركات المخزون الشهرية"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {/* 1. البطاقة المميزة: إجمالي التوريدات الشهرية */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F765D] via-[#0E6B54] to-[#0A4E3D] p-5 text-white shadow-lg shadow-[#0F6D56]/20 border border-[#198E72]/40 flex flex-col justify-between min-h-[146px]">
        <div className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-emerald-300/15 blur-2xl" />

        <div className="flex items-start justify-between gap-2 relative z-10">
          <p className="text-[12.5px] font-bold text-emerald-100/95">
            إجمالي التوريدات الشهرية
          </p>
          <span className="w-8 h-8 rounded-xl bg-white/15 border border-white/15 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4 text-emerald-100" />
          </span>
        </div>

        <div className="flex items-end justify-between gap-2 my-2 relative z-10">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[26px] font-black tracking-tight leading-none" dir="ltr">
              {MOVEMENTS_KPI_SUMMARY.monthlyReceipts}
            </span>
            <span className="text-[14px] font-bold text-emerald-100/90">
              قطعة
            </span>
          </div>

          <svg
            viewBox="0 0 88 32"
            className="w-20 h-8 shrink-0 overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M2 27 C 16 24, 24 14, 36 16 C 48 18, 56 12, 68 8 C 76 5, 81 4, 86 2"
              fill="none"
              stroke="#A7F3D0"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="86" cy="2" r="3" fill="#A7F3D0" />
          </svg>
        </div>

        <div className="flex items-center gap-2 relative z-10">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/15 border border-white/15 text-[11px] font-extrabold text-emerald-100">
            {MOVEMENTS_KPI_SUMMARY.receiptsGrowth}
          </span>
          <span className="text-[11px] text-emerald-100/80 font-medium">
            {MOVEMENTS_KPI_SUMMARY.receiptsCompare}
          </span>
        </div>
      </div>

      {/* 2. عمليات الصرف للطلبات */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(59,130,246,0.08)] hover:border-blue-200 transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            عمليات الصرف للطلبات
          </p>
          <span className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <Package className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[26px] font-black text-[#0F172A] leading-none" dir="ltr">
            {MOVEMENTS_KPI_SUMMARY.dispatchedOrders}
          </span>
          <span className="text-[15px] font-extrabold text-slate-700">
            قطعة
          </span>
        </div>

        <p className="text-[11.5px] text-slate-400 font-semibold">
          طلبات مبيعات مكتملة
        </p>
      </div>

      {/* 3. تسويات ومرتجعات */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(139,92,246,0.08)] hover:border-purple-200 transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            تسويات ومرتجعات
          </p>
          <span className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <RefreshCw className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[22px] font-black text-[#0F6D56] leading-none" dir="ltr">
            {MOVEMENTS_KPI_SUMMARY.adjustmentsPlus}
          </span>
          <span className="text-slate-300 font-bold">/</span>
          <span className="text-[22px] font-black text-[#0F172A] leading-none" dir="ltr">
            {MOVEMENTS_KPI_SUMMARY.adjustmentsMinus}
          </span>
          <span className="text-[14px] font-extrabold text-slate-700">
            قطعة
          </span>
        </div>

        <p className="text-[11.5px] text-slate-400 font-semibold">
          جرد دوري ومرتجعات عملاء
        </p>
      </div>

      {/* 4. تالف وشطب مخزني */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(244,63,94,0.09)] hover:border-rose-200 transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            تالف وشطب مخزني
          </p>
          <span className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[26px] font-black text-rose-600 leading-none" dir="ltr">
            {MOVEMENTS_KPI_SUMMARY.damagedCount}
          </span>
          <span className="text-[15px] font-extrabold text-[#0F172A]">
            قطع
          </span>
        </div>

        <p className="text-[11.5px] text-slate-400 font-semibold">
          أضرار وفحص جودة
        </p>
      </div>
    </section>
  );
};