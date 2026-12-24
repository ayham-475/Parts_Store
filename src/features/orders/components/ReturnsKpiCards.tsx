'use client';

import React, { useMemo } from 'react';
import {
  RotateCcw,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { formatYER, type ReturnRequestRecord } from '../ordersMockData';

interface ReturnsKpiCardsProps {
  returnsList: ReturnRequestRecord[];
}

export const ReturnsKpiCards = ({ returnsList }: ReturnsKpiCardsProps) => {
  const stats = useMemo(() => {
    const total = returnsList.length;
    const awaitingReview = returnsList.filter(
      (r) => r.requestStatus === 'pending_review' || r.requestStatus === 'received'
    ).length;
    const restockedGood = returnsList.filter(
      (r) => r.inspectionDecision === 'good_restock'
    ).length;
    const rejectedOrDamaged = returnsList.filter(
      (r) =>
        r.inspectionDecision === 'damaged_writeoff' ||
        r.inspectionDecision === 'rejected' ||
        r.requestStatus === 'rejected'
    ).length;
    const totalRefunded = returnsList.reduce((s, r) => s + r.refundAmountYer, 0);

    return { total, awaitingReview, restockedGood, rejectedOrDamaged, totalRefunded };
  }, [returnsList]);

  return (
    <section
      aria-label="مؤشرات المرتجعات والضمان"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {/* 1. إجمالي طلبات الإرجاع */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F765D] via-[#0E6B54] to-[#0A4E3D] p-5 text-white shadow-lg shadow-[#0F6D56]/20 border border-[#198E72]/40 flex flex-col justify-between min-h-[140px]">
        <div className="pointer-events-none absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-emerald-300/15 blur-2xl" />
        <div className="flex items-start justify-between gap-2 relative z-10">
          <p className="text-[12.5px] font-bold text-emerald-100/95">
            إجمالي طلبات الإرجاع
          </p>
          <span className="w-8 h-8 rounded-xl bg-white/15 border border-white/15 flex items-center justify-center shrink-0">
            <RotateCcw className="w-4 h-4 text-emerald-100" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5 my-2 relative z-10">
          <span className="text-[28px] font-black leading-none">{stats.total}</span>
          <span className="text-[13.5px] font-bold text-emerald-100/90">طلب</span>
        </div>
        <p className="text-[11px] text-emerald-100/85 font-semibold relative z-10">
          إجمالي المسترد: {formatYER(stats.totalRefunded)}
        </p>
      </div>

      {/* 2. بانتظار المراجعة */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex flex-col justify-between min-h-[140px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            بانتظار المراجعة والفحص
          </p>
          <span className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[28px] font-black text-amber-600 leading-none">
            {stats.awaitingReview}
          </span>
          <span className="text-[14px] font-extrabold text-[#0F172A]">طلب</span>
        </div>
        <span className="self-start px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-[11px] font-bold">
          جديد / قيد الفحص
        </span>
      </div>

      {/* 3. مُعاد للمخزون (سليم) */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex flex-col justify-between min-h-[140px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            مُعاد للمخزون (سليم)
          </p>
          <span className="w-9 h-9 rounded-xl bg-[#E6F5EE] border border-[#C7E4D8] text-[#0F6D56] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[28px] font-black text-[#0F6D56] leading-none">
            {stats.restockedGood}
          </span>
          <span className="text-[14px] font-extrabold text-[#0F172A]">قطعة</span>
        </div>
        <span className="self-start px-2.5 py-0.5 rounded-full bg-[#E6F5EE] text-[#0D6B54] text-[11px] font-bold">
          قابلة لإعادة البيع
        </span>
      </div>

      {/* 4. مرفوض / تالف */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex flex-col justify-between min-h-[140px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            مرفوض / تالف
          </p>
          <span className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-600 flex items-center justify-center shrink-0">
            <XCircle className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[28px] font-black text-rose-600 leading-none">
            {stats.rejectedOrDamaged}
          </span>
          <span className="text-[14px] font-extrabold text-[#0F172A]">طلب</span>
        </div>
        <span className="self-start px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200/80 text-rose-600 text-[11px] font-bold">
          شطب أو خارج الضمان
        </span>
      </div>
    </section>
  );
};