'use client';

import React from 'react';
import { ORDER_STATUS_DISTRIBUTION } from '../dashboardMockData';

export const OrderStatusDonut = () => {
  const size = 164;
  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gap = 3.5;

  let cumulativePercent = 0;

  return (
    <div className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] h-full flex flex-col justify-between">
      {/* العنوان */}
      <h2 className="text-[15.5px] sm:text-[16px] font-black text-[#0F172A] mb-4">
        توزيع حالات الطلبات والمدفوعات
      </h2>

      {/* المحتوى: المفتاح يميناً والدائرة يساراً كما في الصورة */}
      <div className="flex flex-col sm:flex-row xl:flex-row items-center justify-between gap-5 my-auto">
        {/* قائمة النسب */}
        <ul className="space-y-3 w-full sm:w-auto flex-1">
          {ORDER_STATUS_DISTRIBUTION.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 text-[12.5px] group"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-bold text-slate-700 group-hover:text-[#0F172A] transition-colors">
                  {item.label}
                </span>
              </div>
              <span className="font-black text-[#0F172A] tabular-nums">
                {item.percentage}%
              </span>
            </li>
          ))}
        </ul>

        {/* الرسم الدائري (Donut Chart) */}
        <div className="relative w-[164px] h-[164px] shrink-0 flex items-center justify-center">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90"
            role="img"
            aria-label="توزيع حالات الطلبات"
          >
            {ORDER_STATUS_DISTRIBUTION.map((segment) => {
              const segmentLength =
                (segment.percentage / 100) * circumference;
              const visibleLength = Math.max(segmentLength - gap, 0);
              const dashOffset = -(cumulativePercent / 100) * circumference;
              cumulativePercent += segment.percentage;

              return (
                <circle
                  key={segment.id}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${visibleLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  className="transition-opacity duration-200 hover:opacity-85 cursor-pointer"
                >
                  <title>{`${segment.label}: ${segment.percentage}% (${segment.count} طلب)`}</title>
                </circle>
              );
            })}
          </svg>

          {/* المركز الداخلي للدائرة */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[20px] font-black text-[#0F172A] leading-none">
              842
            </span>
            <span className="text-[10.5px] font-bold text-slate-400 mt-1">
              إجمالي الطلبات
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};