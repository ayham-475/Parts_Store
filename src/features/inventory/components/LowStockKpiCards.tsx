'use client';

import React from 'react';
import {
  AlertTriangle,
  XCircle,
  Package,
  TrendingUp,
} from 'lucide-react';
import { LOW_STOCK_KPI_SUMMARY } from '../data/inventoryMockData';

export const LowStockKpiCards = () => {
  return (
    <section
      aria-label="ملخص تنبيهات النواقص"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {/* 1. البطاقة المميزة: إجمالي تنبيهات النواقص */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F765D] via-[#0E6B54] to-[#0A4E3D] p-5 text-white shadow-lg shadow-[#0F6D56]/20 border border-[#198E72]/40 flex flex-col justify-between min-h-[146px]">
        <div className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-emerald-300/15 blur-2xl" />

        <div className="flex items-start justify-between gap-2 relative z-10">
          <p className="text-[12.5px] font-bold text-emerald-100/95">
            إجمالي القطع المتأثرة بالنقص
          </p>
          <span className="w-8 h-8 rounded-xl bg-white/15 border border-white/15 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4 text-amber-300" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2 relative z-10">
          <span className="text-[28px] font-black leading-none">
            {LOW_STOCK_KPI_SUMMARY.totalAlerts}
          </span>
          <span className="text-[14px] font-bold text-emerald-100/90">
            قطعة تحتاج توريد
          </span>
        </div>

        <div className="flex items-center gap-2 relative z-10">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/15 border border-white/15 text-[11px] font-bold text-emerald-100">
            مراقبة فورية للمستودع
          </span>
        </div>
      </div>

      {/* 2. نفد المخزون تماماً (أولوية قصوى) */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(244,63,94,0.10)] hover:border-rose-200 transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            نفد المخزون تماماً
          </p>
          <span className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-600 flex items-center justify-center shrink-0">
            <XCircle className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[26px] font-black text-rose-600 leading-none">
            {LOW_STOCK_KPI_SUMMARY.criticalOutCount}
          </span>
          <span className="text-[15px] font-extrabold text-[#0F172A]">
            قطع
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200/70 text-rose-700 text-[11px] font-bold">
            أولوية قصوى • توقف بيع
          </span>
        </div>
      </div>

      {/* 3. مخزون منخفض دون الحد */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(245,158,11,0.10)] hover:border-amber-200 transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            مخزون منخفض دون الحد
          </p>
          <span className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[26px] font-black text-amber-600 leading-none">
            {LOW_STOCK_KPI_SUMMARY.lowWarningCount}
          </span>
          <span className="text-[15px] font-extrabold text-[#0F172A]">
            قطعة
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-[11px] font-bold">
            قرب النفاد • يتطلب تزويد
          </span>
        </div>
      </div>

      {/* 4. الكمية المقترح توريدها */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(15,109,86,0.08)] hover:border-[#C7E4D8] transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            الكمية المقترح توريدها
          </p>
          <span className="w-9 h-9 rounded-xl bg-[#E6F5EE] border border-[#C7E4D8] text-[#0F6D56] flex items-center justify-center shrink-0">
            <Package className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[26px] font-black text-[#0F6D56] leading-none">
            +{LOW_STOCK_KPI_SUMMARY.suggestedTotalQty}
          </span>
          <span className="text-[15px] font-extrabold text-[#0F172A]">
            وحدة
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E6F5EE] text-[#0D6B54] text-[11px] font-bold">
            <TrendingUp className="w-3 h-3" />
            <span>للوصول للحد الآمن</span>
          </span>
        </div>
      </div>
    </section>
  );
};