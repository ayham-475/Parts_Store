'use client';

import React from 'react';
import Link from 'next/link';
import { HeadphonesIcon, ShieldCheck, Zap, ArrowLeft } from 'lucide-react';

export const SellerFooter = () => {
  return (
    <footer
      className="hidden lg:flex w-full h-[80px] rounded-xl overflow-hidden shadow-lg border border-slate-200 mt-6 shrink-0 relative"
      dir="rtl"
    >
      {/* القسم الأيمن الفاتح (المميزات) */}
      <div className="w-[55%] bg-[#F0F7FF] flex items-center justify-around px-6 relative">
        {/* الفاصل المائل بين القسمين */}
        <div className="absolute left-[-20px] top-0 bottom-0 w-[40px] bg-[#0A1128] -skew-x-[20deg] z-10" />

        <div className="flex items-center gap-3 z-0">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            <HeadphonesIcon className="w-5 h-5 text-[#0A1128]" />
          </div>
          <p className="text-[12px] font-black text-[#0A1128] leading-tight">
            دعم فني متميز
            <br />
            على مدار الساعة
          </p>
        </div>

        {/* خط فاصل */}
        <div className="w-px h-10 bg-blue-200/50 z-0" />

        <div className="flex items-center gap-3 z-0">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#0A1128]" />
          </div>
          <p className="text-[12px] font-black text-[#0A1128] leading-tight">
            أمان عالي
            <br />
            في جميع المعاملات
          </p>
        </div>

        {/* خط فاصل */}
        <div className="w-px h-10 bg-blue-200/50 z-0" />

        <div className="flex items-center gap-3 z-0">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-[#0A1128]" />
          </div>
          <p className="text-[12px] font-black text-[#0A1128] leading-tight">
            سرعة في التنفيذ
            <br />
            وتجهيز الطلبات
          </p>
        </div>
      </div>

      {/* القسم الأيسر الداكن (الإعلان) */}
      <div className="w-[45%] bg-[#0A1128] flex items-center justify-between pl-6 pr-10 relative overflow-hidden">
        {/* نصوص وزر التطوير */}
        <div className="relative z-10 flex flex-col items-start mr-4">
          <p className="text-[14px] font-black text-white mb-2">
            نصل بك إلى المزيد من العملاء .. AutoParts Pro
          </p>
          <Link
            href="/seller/store"
            className="bg-[#FDE047] hover:bg-yellow-400 text-[#0A1128] px-4 py-1.5 rounded-full text-[12px] font-black transition-colors flex items-center gap-1.5"
          >
            <span>تطوير متجرك الآن</span>
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={3} />
          </Link>
        </div>

        {/* الأشكال التجميلية في الخلفية */}
        <div className="absolute left-0 top-0 bottom-0 w-[180px] flex items-center justify-end gap-2 opacity-80 pointer-events-none">
          {/* دائرة الفرامل / الديسك */}
          <div className="w-16 h-16 rounded-full bg-slate-700/50 flex items-center justify-center border-4 border-slate-600/30 shadow-inner relative">
            <div className="w-6 h-6 rounded-full bg-[#0A1128] border-2 border-slate-500/50" />
            <div className="absolute top-2 w-1.5 h-1.5 bg-white/20 rounded-full" />
            <div className="absolute bottom-2 w-1.5 h-1.5 bg-white/20 rounded-full" />
            <div className="absolute left-2 w-1.5 h-1.5 bg-white/20 rounded-full" />
            <div className="absolute right-2 w-1.5 h-1.5 bg-white/20 rounded-full" />
          </div>

          {/* شكل المبرد (الراديتر) البرتقالي */}
          <div className="w-10 h-12 bg-orange-600 rounded-sm border-2 border-orange-700 flex flex-col justify-evenly p-0.5">
            <div className="w-full h-[2px] bg-orange-900/40" />
            <div className="w-full h-[2px] bg-orange-900/40" />
            <div className="w-full h-[2px] bg-orange-900/40" />
            <div className="w-full h-[2px] bg-orange-900/40" />
            <div className="w-full h-[2px] bg-orange-900/40" />
          </div>

          {/* الخط المموج */}
          <svg
            width="40"
            height="30"
            viewBox="0 0 40 30"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="opacity-50"
          >
            <path
              d="M2 15 C 8 5, 12 25, 20 15 C 28 5, 32 25, 38 15"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </footer>
  );
};