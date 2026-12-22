'use client';

import React from 'react';
import { SALES_ANALYTICS_DATA } from '../dashboardMockData';

interface Point {
  x: number;
  y: number;
}

// تحويل النقاط إلى منحنى SVG ناعم (Smooth Bezier Curve)
function buildSmoothLinePath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

export const SalesAnalyticsChart = () => {
  const width = 680;
  const height = 225;
  const padTop = 18;
  const padBottom = 34;
  const padLeft = 18;
  const padRight = 18;

  const chartWidth = width - padLeft - padRight;
  const chartHeight = height - padTop - padBottom;
  const maxValue = 850000;

  const yTicks = [800000, 600000, 400000, 200000, 0];

  // ترتيب النقاط من اليمين إلى اليسار لتناسب القراءة العربية RTL
  const count = SALES_ANALYTICS_DATA.length;
  const salesPoints: Point[] = SALES_ANALYTICS_DATA.map((item, idx) => {
    const x =
      padLeft + chartWidth - (idx / (count - 1)) * chartWidth;
    const y = padTop + chartHeight - (item.sales / maxValue) * chartHeight;
    return { x, y };
  });

  const ordersPoints: Point[] = SALES_ANALYTICS_DATA.map((item, idx) => {
    const x =
      padLeft + chartWidth - (idx / (count - 1)) * chartWidth;
    const y = padTop + chartHeight - (item.orders / maxValue) * chartHeight;
    return { x, y };
  });

  const salesLine = buildSmoothLinePath(salesPoints);
  const ordersLine = buildSmoothLinePath(ordersPoints);

  const baselineY = padTop + chartHeight;
  const salesArea = `${salesLine} L ${salesPoints[salesPoints.length - 1].x} ${baselineY} L ${salesPoints[0].x} ${baselineY} Z`;
  const ordersArea = `${ordersLine} L ${ordersPoints[ordersPoints.length - 1].x} ${baselineY} L ${ordersPoints[0].x} ${baselineY} Z`;

  return (
    <div className="rounded-2xl bg-white p-5 sm:p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] h-full flex flex-col">
      {/* عنوان البطاقة ومفتاح الرسم */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-[15.5px] sm:text-[16px] font-black text-[#0F172A]">
          تحليل المبيعات والطلبات
        </h2>

        <div className="inline-flex items-center gap-4 px-3.5 py-1.5 rounded-full bg-[#F8FAFC] border border-slate-200/80 text-[11.5px] font-bold">
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0F6D56]" />
            <span>إجمالي المبيعات</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]" />
            <span>إجمالي الطلبات</span>
          </span>
        </div>
      </div>

      {/* منطقة الرسم البياني */}
      <div className="flex items-stretch gap-2.5 flex-1 min-h-[225px]">
        {/* الرسم SVG */}
        <div className="flex-1 overflow-x-auto [&::-webkit-scrollbar]:hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-full min-w-[460px]"
            role="img"
            aria-label="مخطط تحليل المبيعات والطلبات"
          >
            <defs>
              <linearGradient id="emeraldAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#128A6C" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#128A6C" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="blueAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* خطوط الشبكة الأفقية */}
            {yTicks.map((tick) => {
              const y = padTop + chartHeight - (tick / maxValue) * chartHeight;
              return (
                <line
                  key={tick}
                  x1={padLeft}
                  x2={width - padRight}
                  y1={y}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
              );
            })}

            {/* تعبئة المساحة تحت منحنى الطلبات */}
            <path d={ordersArea} fill="url(#blueAreaFill)" />

            {/* تعبئة المساحة تحت منحنى المبيعات */}
            <path d={salesArea} fill="url(#emeraldAreaFill)" />

            {/* خط الطلبات الأزرق المتقطع */}
            <path
              d={ordersLine}
              fill="none"
              stroke="#3B82F6"
              strokeWidth="2.2"
              strokeDasharray="5 5"
              strokeLinecap="round"
            />

            {/* خط المبيعات الزمردي المتصل */}
            <path
              d={salesLine}
              fill="none"
              stroke="#0F6D56"
              strokeWidth="2.6"
              strokeLinecap="round"
            />

            {/* نقاط تفاعلية لطيفة عند تمرير الماوس */}
            {salesPoints.map((pt, idx) => (
              <g key={SALES_ANALYTICS_DATA[idx].label} className="group cursor-pointer">
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4"
                  fill="#ffffff"
                  stroke="#0F6D56"
                  strokeWidth="2.2"
                  className="opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="14"
                  fill="transparent"
                >
                  <title>
                    {`${SALES_ANALYTICS_DATA[idx].label}: ${SALES_ANALYTICS_DATA[idx].sales.toLocaleString()} ر.ي`}
                  </title>
                </circle>
              </g>
            ))}

            {/* تسميات الأشهر على المحور الأفقي */}
            {SALES_ANALYTICS_DATA.map((item, idx) => {
              const x = salesPoints[idx].x;
              return (
                <text
                  key={item.label}
                  x={x}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-slate-400 text-[11px] font-semibold"
                >
                  {item.label}
                </text>
              );
            })}
          </svg>
        </div>

        {/* قيم المحور الرأسي على اليسار كما في التصميم */}
        <div className="flex flex-col justify-between pb-[30px] pt-[12px] text-left shrink-0 select-none">
          {yTicks.map((tick) => (
            <span
              key={tick}
              className="text-[10.5px] font-semibold text-slate-400 leading-none"
            >
              {tick === 0 ? '0 ر.ي' : `${tick.toLocaleString()} ر.ي`}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};