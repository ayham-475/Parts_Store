'use client';

import React, { useState } from 'react';
import {
  Check,
  FileCheck,
  ShieldCheck,
  PlayCircle,
  Copy,
  ShoppingBag,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';

type AccountRole = 'customer';

interface SuccessScreenProps {
  accountType?: AccountRole;
  userName?: string;
  requestCode?: string;
}

export const SuccessScreen = ({
  userName,
}: SuccessScreenProps) => {
  const displayName = userName?.trim() || 'عميلنا العزيز';

  return (
    <div
      className="animate-in zoom-in-95 fade-in duration-500 flex flex-col items-center justify-center text-center py-6 px-4"
      dir="rtl"
    >
      {/* الشعار والأيقونة العلوية */}
      <div className="mb-6 flex flex-col items-center">
        <div className="flex items-center gap-2 mb-8 opacity-90">
          <div className="w-9 h-9 rounded-xl border border-zinc-800 flex items-center justify-center bg-[#18181B]">
            <div className="w-4 h-2 bg-[#DC2626] rounded-t-full" />
          </div>
          <span className="text-[20px] font-black text-[#18181B]">غِـيَـار</span>
        </div>

        {/* دائرة النجاح */}
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center relative mb-4">
          <div className="absolute inset-0 bg-[#DC2626] opacity-10 rounded-full animate-ping motion-reduce:animate-none" />
          <div className="w-14 h-14 bg-[#DC2626] rounded-full flex items-center justify-center shadow-lg shadow-red-600/30 relative z-10">
            <Check className="w-7 h-7 text-white" strokeWidth={3} />
          </div>
        </div>
      </div>

      <h1 className="text-[26px] font-black text-[#18181B] mb-2">
        تم إنشاء حسابك بنجاح
      </h1>
      <p className="text-[16px] font-black text-[#DC2626] mb-4">
        أهلاً بك، {displayName}
      </p>
      <p className="text-[13px] font-bold text-zinc-500 max-w-[340px] leading-relaxed mb-8">
        حسابك جاهز الآن! يمكنك البحث عن قطع غيار سيارتك وإضافتها إلى السلة وإتمام طلبك مباشرة.
      </p>

      <div className="w-full max-w-[360px] space-y-3 mb-6">
        <Link
          href="/"
          className="w-full bg-[#DC2626] hover:bg-[#B91C1C] text-white h-[50px] rounded-xl text-[14px] font-black transition-colors shadow-md shadow-red-600/20 active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <ShoppingBag className="w-4 h-4" />
          ابدأ التسوق الآن
        </Link>
        <Link
          href="/login"
          className="w-full bg-zinc-100 hover:bg-zinc-200 text-[#18181B] h-[48px] rounded-xl text-[13px] font-black transition-colors flex items-center justify-center"
        >
          الانتقال لتسجيل الدخول
        </Link>
      </div>

      {/* الشعار السفلي */}
      <p className="mt-8 text-[14px] font-black text-zinc-600">
        غِيار — قطعتك الصح بأسرع وقت
      </p>
    </div>
  );
};