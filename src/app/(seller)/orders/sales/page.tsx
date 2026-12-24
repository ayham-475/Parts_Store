'use client';

import React from 'react';
import { PosSalesWorkspace } from '../../../../features/orders/components/PosSalesWorkspace';

export default function ManualSalesPage() {
  return (
    <div
      dir="rtl"
      className="min-h-full flex-1 bg-[#F5F7F8] flex flex-col pb-36 lg:pb-8"
    >
      <main className="p-4 sm:p-6 lg:p-7 space-y-5 max-w-[1600px] w-full mx-auto">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-black text-[#0F172A]">
            طلب يدوي / نقطة بيع سريعة (POS)
          </h1>
          <p className="text-[12.5px] text-slate-500 font-medium mt-0.5">
            تسجيل مبيعات المحل أو الهاتف أو واتساب مع البحث برقم OEM والفلترة الفورية حسب السيارة
          </p>
        </div>

        <PosSalesWorkspace />
      </main>
    </div>
  );
}