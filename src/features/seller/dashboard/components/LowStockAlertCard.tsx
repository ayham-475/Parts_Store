'use client';

import React from 'react';
import { LOW_STOCK_ITEMS } from '../dashboardMockData';

export const LowStockAlertCard = () => {
  return (
    <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
      <h2 className="text-[15px] font-black text-[#0F172A] mb-4">
        تنبيهات المخزون المنخفض
      </h2>

      <div className="space-y-3.5">
        {LOW_STOCK_ITEMS.map((item) => {
          const percent = Math.min(
            100,
            Math.max(12, Math.round((item.remaining / item.maxThreshold) * 100))
          );

          return (
            <div
              key={item.id}
              className="grid grid-cols-12 items-center gap-2.5 text-[12px]"
            >
              {/* اسم القطعة */}
              <span className="col-span-5 font-bold text-slate-700 truncate">
                {item.partName}
              </span>

              {/* شريط التقدم الكهرماني */}
              <div className="col-span-4 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-amber-500 to-amber-400"
                  style={{ width: `${percent}%` }}
                />
              </div>

              {/* الكمية المتبقية */}
              <span className="col-span-3 text-left text-[11px] font-extrabold text-amber-600 whitespace-nowrap">
                {item.remainingLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};