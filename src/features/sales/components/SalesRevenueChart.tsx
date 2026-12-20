'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { DailySalesChartPoint } from '../types';

interface SalesRevenueChartProps {
  data: DailySalesChartPoint[];
}

export const SalesRevenueChart = ({ data }: SalesRevenueChartProps) => {
  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col h-[360px]"
      dir="rtl"
    >
      {/* ترويسة الرسم البياني ومفتاح الألوان */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-[15px] font-black text-[#0F172A]">
            منحنى المبيعات حسب تصنيف القطع (أصلي وكالة مقابل تجاري)
          </h3>
          <p className="text-[11.5px] font-bold text-slate-400 mt-0.5">
            مقارنة التدفقات المالية اليومية بالريال اليمني خلال الشهر الحالي
          </p>
        </div>

        <div className="flex items-center gap-4 text-[11.5px] font-black">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#0057FF]" />
            <span className="text-slate-700">أصلي وكالة (OEM)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#10B981]" />
            <span className="text-slate-700">تجاري / بديل معتمد</span>
          </div>
        </div>
      </div>

      {/* منطقة الرسم */}
      <div className="flex-1 w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="oemGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0057FF" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#0057FF" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="aftermarketGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748B', fontSize: 11, fontWeight: 700 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={(val) => `${val / 1000}k`}
              tick={{ fill: '#64748B', fontSize: 11, fontWeight: 700 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0A1128',
                borderRadius: '12px',
                border: 'none',
                color: '#fff',
                fontSize: '12px',
                fontWeight: 800,
                textAlign: 'right',
              }}
              formatter={(value: number, name: string) => [
                `${value.toLocaleString()} ريال`,
                name === 'oemSales' ? 'أصلي وكالة (OEM)' : 'تجاري معتمد',
              ]}
            />
            <Area
              type="monotone"
              dataKey="oemSales"
              stroke="#0057FF"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#oemGradient)"
            />
            <Area
              type="monotone"
              dataKey="aftermarketSales"
              stroke="#10B981"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#aftermarketGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};