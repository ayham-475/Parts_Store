import React from 'react';
import { AlertCircle } from 'lucide-react';

interface LowStockBannerProps {
  count: number;
}

export const LowStockBanner = ({ count }: LowStockBannerProps) => (
  <div
    className="bg-[#FFF5F5] border border-red-200/80 rounded-2xl p-3.5 sm:p-4 flex items-start sm:items-center gap-3 sm:gap-4"
    dir="rtl"
  >
    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-red-500 flex items-center justify-center shrink-0 shadow-2xs mt-0.5 sm:mt-0">
      <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white stroke-[2.5]" />
    </div>
    <div className="text-right min-w-0">
      <h3 className="text-[13px] sm:text-[14px] font-black text-red-700 leading-snug">
        تنبيه: لديك {count} أصناف وصلت إلى الحد الأدنى أو نفدت تماماً من المستودع الرئيسي
      </h3>
      <p className="text-[11px] sm:text-[12px] font-bold text-red-600/90 mt-0.5 leading-relaxed">
        يرجى تغذية المخزون لضمان استمرار ظهور هذه القطع للعملاء في نتائج البحث ومقارنة العروض.
      </p>
    </div>
  </div>
);



