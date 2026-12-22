'use client';

import React from 'react';
import {
  TrendingUp,
  ShoppingCart,
  CircleDollarSign,
  AlertTriangle,
} from 'lucide-react';
import { KPI_DATA } from '../dashboardMockData';

export const KpiStatsGrid = () => {
  return (
    <section
      aria-label="مؤشرات الأداء الرئيسية"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {/* 1. البطاقة المميزة: إجمالي المبيعات الشهرية */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F765D] via-[#0E6B54] to-[#0A4E3D] p-5 text-white shadow-lg shadow-[#0F6D56]/20 border border-[#198E72]/40 flex flex-col justify-between min-h-[146px]">
        {/* وهج زخرفي ناعم في الخلفية */}
        <div className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-emerald-300/15 blur-2xl" />

        <div className="flex items-start justify-between gap-2 relative z-10">
          <p className="text-[12.5px] font-bold text-emerald-100/95">
            {KPI_DATA.monthlySales.title}
          </p>
          <span className="w-8 h-8 rounded-xl bg-white/15 border border-white/15 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4 text-emerald-100" />
          </span>
        </div>

        <div className="flex items-end justify-between gap-2 my-2 relative z-10">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[24px] sm:text-[26px] font-black tracking-tight leading-none">
              {KPI_DATA.monthlySales.value}
            </span>
            <span className="text-[13px] font-bold text-emerald-100/90">
              {KPI_DATA.monthlySales.currency}
            </span>
          </div>

          {/* منحنى نمو مصغر */}
          <svg
            viewBox="0 0 88 32"
            className="w-20 h-8 shrink-0 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="kpiSpark" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#A7F3D0" stopOpacity="1" />
              </linearGradient>
            </defs>
            <path
              d="M2 26 C 14 24, 18 14, 30 16 C 42 18, 48 22, 60 11 C 70 3, 78 6, 86 2"
              fill="none"
              stroke="url(#kpiSpark)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="86" cy="2" r="3" fill="#A7F3D0" />
          </svg>
        </div>

        <div className="flex items-center gap-2 relative z-10">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/15 border border-white/15 text-[11px] font-extrabold text-emerald-100">
            {KPI_DATA.monthlySales.change}
          </span>
          <span className="text-[11px] text-emerald-100/80 font-medium">
            {KPI_DATA.monthlySales.compareText}
          </span>
        </div>
      </div>

      {/* 2. إجمالي الطلبات */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(15,109,86,0.07)] hover:border-[#C7E4D8] transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            {KPI_DATA.totalOrders.title}
          </p>
          <span className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <ShoppingCart className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[26px] font-black text-[#0F172A] leading-none">
            {KPI_DATA.totalOrders.value}
          </span>
          <span className="text-[15px] font-extrabold text-slate-700">
            {KPI_DATA.totalOrders.unit}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#E6F5EE] text-[#0D6B54] text-[11px] font-extrabold">
            {KPI_DATA.totalOrders.change}
          </span>
          <span className="text-[11px] text-slate-400 font-medium">
            {KPI_DATA.totalOrders.compareText}
          </span>
        </div>
      </div>

      {/* 3. متوسط قيمة الطلب (AOV) */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(15,109,86,0.07)] hover:border-[#C7E4D8] transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            {KPI_DATA.averageOrderValue.title}
          </p>
          <span className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200/70 text-slate-600 flex items-center justify-center shrink-0">
            <CircleDollarSign className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[26px] font-black text-[#0F172A] leading-none">
            {KPI_DATA.averageOrderValue.value}
          </span>
          <span className="text-[14px] font-extrabold text-slate-600">
            {KPI_DATA.averageOrderValue.currency}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-extrabold">
            {KPI_DATA.averageOrderValue.change}
          </span>
          <span className="text-[11px] text-slate-400 font-medium">
            {KPI_DATA.averageOrderValue.compareText}
          </span>
        </div>
      </div>

      {/* 4. تنبيهات المخزون والإيصالات */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(245,158,11,0.10)] hover:border-amber-200 transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            {KPI_DATA.alertsSummary.title}
          </p>
          <span className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </span>
        </div>

        <div className="my-2">
          <p className="text-[14.5px] sm:text-[15px] font-black text-[#0F172A] leading-snug">
            <span className="text-amber-600">
              {KPI_DATA.alertsSummary.lowStockCount}
            </span>{' '}
            قطعة منخفضة{' '}
            <span className="text-slate-300 font-normal mx-0.5">/</span>{' '}
            <span className="text-[#0F6D56]">
              {KPI_DATA.alertsSummary.pendingReceiptsCount}
            </span>{' '}
            إيصالات معلقة
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-[11px] font-bold">
            <AlertTriangle className="w-3 h-3" />
            <span>{KPI_DATA.alertsSummary.badgeLabel}</span>
          </span>
        </div>
      </div>
    </section>
  );
};