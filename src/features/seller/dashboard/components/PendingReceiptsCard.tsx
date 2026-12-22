'use client';

import React from 'react';
import { Paperclip } from 'lucide-react';
import { PENDING_RECEIPTS_ITEMS } from '../dashboardMockData';

export const PendingReceiptsCard = () => {
  return (
    <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
      <h2 className="text-[15px] font-black text-[#0F172A] mb-4">
        إيصالات تحويل بانتظار التحقق
      </h2>

      <div className="divide-y divide-slate-100">
        {PENDING_RECEIPTS_ITEMS.map((receipt) => (
          <div
            key={receipt.id}
            className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5"
          >
            {/* بيانات العميل والمبلغ */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12.5px] font-bold text-[#0F172A] truncate">
                  {receipt.customerName}
                </p>
                <span className="text-[12px] font-black text-[#0F172A] whitespace-nowrap">
                  {receipt.amount}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium truncate mt-0.5">
                {receipt.carModel} • {receipt.paymentSource}
              </p>
            </div>

            {/* أيقونة المرفق + زر التحقق */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label="عرض صورة الإيصال"
                className="w-8 h-8 rounded-lg bg-[#F4F8F6] hover:bg-[#E5F4ED] text-slate-500 hover:text-[#0F6D56] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Paperclip className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                className="px-3 py-1.5 rounded-lg bg-[#0F6D56] hover:bg-[#0B5341] text-white text-[11.5px] font-bold shadow-sm shadow-[#0F6D56]/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                تحقق الآن
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};