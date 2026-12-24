'use client';

import React, { useMemo } from 'react';
import {
  TrendingUp,
  Clock,
  PackageCheck,
  Receipt,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  formatYER,
  isOrderFitmentVerified,
  type OrderRecord,
} from '../ordersMockData';

interface OrdersKpiCardsProps {
  orders: OrderRecord[];
}

export const OrdersKpiCards = ({ orders }: OrdersKpiCardsProps) => {
  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter((o) => o.orderStatus !== 'cancelled')
      .reduce((sum, o) => sum + o.grandTotalYer, 0);
    const pendingConfirm = orders.filter((o) => o.orderStatus === 'pending').length;
    const processingOrChecking = orders.filter(
      (o) =>
        o.orderStatus === 'confirmed' ||
        o.orderStatus === 'processing' ||
        (!isOrderFitmentVerified(o) &&
          !['delivered', 'cancelled', 'returned'].includes(o.orderStatus))
    ).length;
    const pendingReceipts = orders.filter(
      (o) => o.payment.paymentStatus === 'submitted'
    ).length;
    const readyToShip = orders.filter(
      (o) => o.orderStatus === 'ready_to_ship'
    ).length;

    return {
      totalOrders,
      totalRevenue,
      pendingConfirm,
      processingOrChecking,
      pendingReceipts,
      readyToShip,
    };
  }, [orders]);

  return (
    <section
      aria-label="مؤشرات إدارة الطلبات"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {/* 1. البطاقة المميزة: إجمالي الطلبات والمبيعات */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F765D] via-[#0E6B54] to-[#0A4E3D] p-5 text-white shadow-lg shadow-[#0F6D56]/20 border border-[#198E72]/40 flex flex-col justify-between min-h-[146px]">
        <div className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-emerald-300/15 blur-2xl" />

        <div className="flex items-start justify-between gap-2 relative z-10">
          <p className="text-[12.5px] font-bold text-emerald-100/95">
            إجمالي الطلبات المسجّلة
          </p>
          <span className="w-8 h-8 rounded-xl bg-white/15 border border-white/15 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4 text-emerald-100" />
          </span>
        </div>

        <div className="flex items-end justify-between gap-2 my-2 relative z-10">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[28px] font-black tracking-tight leading-none">
              {stats.totalOrders}
            </span>
            <span className="text-[13.5px] font-bold text-emerald-100/90">
              طلب
            </span>
          </div>

          <svg
            viewBox="0 0 88 32"
            className="w-20 h-8 shrink-0 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ordersSpark" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#A7F3D0" stopOpacity="1" />
              </linearGradient>
            </defs>
            <path
              d="M2 25 C 16 22, 22 14, 34 16 C 46 18, 52 12, 64 9 C 74 6, 80 5, 86 2"
              fill="none"
              stroke="url(#ordersSpark)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="86" cy="2" r="3" fill="#A7F3D0" />
          </svg>
        </div>

        <div className="flex items-center justify-between gap-2 relative z-10">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/15 border border-white/15 text-[11px] font-extrabold text-emerald-100">
            +8.4%
          </span>
          <span className="text-[11px] text-emerald-100/85 font-semibold truncate">
            {formatYER(stats.totalRevenue)}
          </span>
        </div>
      </div>

      {/* 2. بانتظار التأكيد */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(245,158,11,0.09)] hover:border-amber-200 transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            طلبات بانتظار التأكيد
          </p>
          <span className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[28px] font-black text-amber-600 leading-none">
            {stats.pendingConfirm}
          </span>
          <span className="text-[14px] font-extrabold text-[#0F172A]">طلب</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-[11px] font-bold">
            <AlertTriangle className="w-3 h-3" />
            <span>يتطلب مراجعة سريعة</span>
          </span>
        </div>
      </div>

      {/* 3. قيد التجهيز وفحص التوافق */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(59,130,246,0.08)] hover:border-blue-200 transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            قيد التجهيز وفحص التوافق
          </p>
          <span className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <PackageCheck className="w-4 h-4" />
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 my-2">
          <span className="text-[28px] font-black text-blue-600 leading-none">
            {stats.processingOrChecking}
          </span>
          <span className="text-[14px] font-extrabold text-[#0F172A]">طلب</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-[11px] font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>مطابقة رقم الشاصي / OEM</span>
          </span>
        </div>
      </div>

      {/* 4. إيصالات معلقة / جاهز للشحن */}
      <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_20px_rgba(15,109,86,0.07)] hover:border-[#C7E4D8] transition-all flex flex-col justify-between min-h-[146px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12.5px] font-bold text-slate-500">
            إيصالات معلقة / جاهز للشحن
          </p>
          <span className="w-9 h-9 rounded-xl bg-[#E6F5EE] border border-[#C7E4D8] text-[#0F6D56] flex items-center justify-center shrink-0">
            <Receipt className="w-4 h-4" />
          </span>
        </div>

        <div className="my-2">
          <p className="text-[18px] font-black text-[#0F172A] leading-snug">
            <span className="text-amber-600">{stats.pendingReceipts}</span>{' '}
            <span className="text-[14.5px]">إيصال</span>{' '}
            <span className="text-slate-300 font-normal mx-1">/</span>{' '}
            <span className="text-[#0F6D56]">{stats.readyToShip}</span>{' '}
            <span className="text-[14.5px]">جاهز للشحن</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E6F5EE] text-[#0D6B54] text-[11px] font-bold">
            <span>تحويلات بنكية + تجهيز</span>
          </span>
        </div>
      </div>
    </section>
  );
};