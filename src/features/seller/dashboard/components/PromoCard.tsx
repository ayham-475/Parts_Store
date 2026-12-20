'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Sparkles } from 'lucide-react';

export const PromoCard = () => {
  return (
    <div className="rounded-2xl xl:rounded-[24px] bg-[#0B1527] relative overflow-hidden shadow-sm w-full h-auto xl:h-[220px] flex items-center group">
      {/* الخلفية البصرية */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
        <Image
          src="/OIP.webp"
          alt="إدارة متجرك على منصة غيار"
          fill
          className="object-cover object-left opacity-65 xl:opacity-80 transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 1280px) 100vw, 420px"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#0B1527] via-[#0B1527]/92 to-[#0B1527]/40" />
      </div>

      {/* محتوى مدمج في الجوال والتابلت، وموسّع في الحاسوب */}
      <div className="relative z-10 p-3.5 sm:p-4 xl:p-6 w-full xl:w-[82%] flex flex-row xl:flex-col items-center xl:items-start justify-between xl:justify-center gap-3 text-right">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#FCD34D] mb-0.5 xl:hidden">
            <Sparkles className="w-3 h-3" />
            <span>غِـيَـار برو للتجار</span>
          </div>

          <h2 className="text-[14px] sm:text-[16px] xl:text-[22px] font-black leading-snug xl:leading-[1.3] text-white">
            مع{' '}
            <span className="text-[#FCD34D]">منصة غِـيَـار</span>{' '}
            <br className="hidden xl:inline" />
            أعمالك تنمو بشكل أكبر
          </h2>

          <p className="hidden xl:block text-[12px] text-slate-200 font-medium leading-relaxed mt-2">
            منصة متكاملة لبيع قطع غيار السيارات
            <br />
            بسهولة وأمان
          </p>
        </div>

        <Link
          href="/seller/store"
          className="bg-[#FCD34D] hover:bg-yellow-400 text-[#0A1128] px-3.5 sm:px-4 xl:px-5 py-2 xl:py-2.5 rounded-xl font-black text-[11px] sm:text-[12px] flex items-center justify-center gap-1.5 transition-all shrink-0 shadow-md active:scale-95"
        >
          <span>إدارة متجرك</span>
          <ArrowLeft className="w-3.5 h-3.5 xl:w-4 xl:h-4" strokeWidth={3} />
        </Link>
      </div>
    </div>
  );
};