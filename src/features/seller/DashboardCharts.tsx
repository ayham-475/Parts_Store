'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';

export interface SalesChartPoint {
  date: string;
  sales: number;
  ordersCount: number;
}

export interface OrderStatusChartItem {
  name: string;
  value: number;
  color: string;
}

interface SalesLineChartProps {
  data: SalesChartPoint[];
}

interface OrderStatusPieChartProps {
  data: OrderStatusChartItem[];
  totalOrders: number;
}

// خطاف لقياس عرض الحاوية الفعلي بالبكسل دون الاعتماد على ResponsiveContainer
function useContainerWidth(defaultWidth: number) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState<number>(defaultWidth);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const measure = () => {
      const nextWidth = Math.floor(element.getBoundingClientRect().width);
      if (nextWidth > 0) {
        setWidth(nextWidth);
      }
    };

    measure();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => measure());
      observer.observe(element);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return { containerRef, width };
}

// 1. مخطط المبيعات المساحي المتدرج (Area Chart)
export const SalesLineChart = ({ data = [] }: SalesLineChartProps) => {
  const { containerRef, width } = useContainerWidth(520);
  const hasAnySales = data.some((point) => point.sales > 0);

  // إذا كانت جميع المبيعات في يوم واحد، نضيف نقطة بداية صفرية ليرتسم منحنى النمو بوضوح
  const normalizedData: SalesChartPoint[] =
    data.length === 1
      ? [{ date: 'البداية', sales: 0, ordersCount: 0 }, ...data]
      : data;

  if (normalizedData.length === 0 || !hasAnySales) {
    return (
      <div className="w-full h-[240px] flex flex-col items-center justify-center text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 p-4">
        <BarChart3 className="w-8 h-8 text-slate-300 mb-2" />
        <p className="text-xs font-black text-slate-600">
          لا توجد مبيعات مسجلة خلال هذه الفترة
        </p>
        <p className="text-[11px] font-bold text-slate-400 mt-1">
          سيظهر منحنى نمو المبيعات تلقائياً فور تسجيل الطلبات
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full min-w-0 h-[245px] overflow-hidden"
      dir="ltr"
    >
      <AreaChart
        width={width}
        height={245}
        data={normalizedData}
        margin={{ top: 18, right: 16, left: -4, bottom: 6 }}
      >
        <defs>
          <linearGradient id="ghyarSalesGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#0057FF" stopOpacity={0.24} />
            <stop offset="95%" stopColor="#0057FF" stopOpacity={0.02} />
          </linearGradient>
        </defs>

        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke="#E2E8F0"
        />

        <XAxis
          dataKey="date"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: '#64748B', fontWeight: 700 }}
          dy={8}
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          width={52}
          tick={{ fontSize: 11, fill: '#64748B', fontWeight: 700 }}
          tickFormatter={(value: number) =>
            value >= 1000 ? `${Math.round(value / 1000)}k` : `${value}`
          }
        />

        <Tooltip
          cursor={{ stroke: '#0057FF', strokeWidth: 1, strokeDasharray: '4 4' }}
          contentStyle={{
            borderRadius: '14px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.12)',
            fontWeight: 800,
            fontSize: '12px',
            direction: 'rtl',
            textAlign: 'right',
          }}
          formatter={(value: unknown) => [
            `${Number(value ?? 0).toLocaleString()} ريال`,
            'إجمالي المبيعات',
          ]}
          labelFormatter={(label) => `التاريخ: ${label}`}
        />

        <Area
          type="monotone"
          dataKey="sales"
          stroke="#0057FF"
          strokeWidth={3}
          isAnimationActive={false}
          fillOpacity={1}
          fill="url(#ghyarSalesGradient)"
          dot={{ r: 4.5, strokeWidth: 2.5, fill: '#FFFFFF', stroke: '#0057FF' }}
          activeDot={{
            r: 6.5,
            fill: '#0057FF',
            stroke: '#FFFFFF',
            strokeWidth: 2,
          }}
        />
      </AreaChart>
    </div>
  );
};

// 2. المخطط الدائري الديناميكي لحالة الطلبات (Donut Chart)
export const OrderStatusPieChart = ({
  data = [],
  totalOrders = 0,
}: OrderStatusPieChartProps) => {
  const { containerRef, width } = useContainerWidth(230);
  const activeSlices = data.filter((item) => item.value > 0);

  if (totalOrders === 0 || activeSlices.length === 0) {
    return (
      <div className="w-full h-[180px] flex flex-col items-center justify-center text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 p-3">
        <PieChartIcon className="w-7 h-7 text-slate-300 mb-1.5" />
        <p className="text-[11.5px] font-black text-slate-500">
          لا توجد طلبات حالياً
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full min-w-0 h-[180px] flex items-center justify-center overflow-hidden"
      dir="ltr"
    >
      <PieChart width={width} height={180}>
        <Pie
          data={activeSlices}
          cx="50%"
          cy="50%"
          innerRadius={52}
          outerRadius={72}
          paddingAngle={activeSlices.length > 1 ? 3 : 0}
          dataKey="value"
          stroke="none"
          isAnimationActive={false}
        >
          {activeSlices.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>

        <Tooltip
          contentStyle={{
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 8px 20px -4px rgba(15, 23, 42, 0.12)',
            fontWeight: 800,
            fontSize: '12px',
            direction: 'rtl',
            textAlign: 'right',
          }}
          formatter={(value: unknown, name: unknown) => [
            `${Number(value ?? 0)} طلب`,
            String(name),
          ]}
        />

        <text
          x="50%"
          y="46%"
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-[#0F172A] font-black text-xl sm:text-2xl"
        >
          {totalOrders}
        </text>
        <text
          x="50%"
          y="60%"
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-slate-500 font-bold text-[11px]"
        >
          طلب
        </text>
      </PieChart>
    </div>
  );
};