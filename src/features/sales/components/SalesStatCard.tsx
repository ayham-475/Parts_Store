import React from 'react';
import { SalesSummaryStats } from '../types';

interface SalesStatCardProps {
  title: string;
  value: string;
  unit: string;
  subBadgeText: string;
  subBadgeStyle: string;
  indicatorColor: string;
  valueColor?: string;
}

export const SalesStatCard = ({
  title,
  value,
  unit,
  subBadgeText,
  subBadgeStyle,
  indicatorColor,
  valueColor = 'text-[#0F172A]',
}: SalesStatCardProps) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex items-center justify-between shadow-2xs hover:border-slate-300 transition-all">
      <div className="flex-1 text-right pl-3">
        <p className="text-[12px] font-extrabold text-slate-500 mb-1.5">{title}</p>
        <div className="flex items-baseline gap-1.5 mb-2.5">
          <span className={`text-[24px] font-black leading-none ${valueColor}`}>
            {value}
          </span>
          <span className="text-[12px] font-bold text-slate-500">{unit}</span>
        </div>
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-black ${subBadgeStyle}`}
        >
          {subBadgeText}
        </span>
      </div>

      {/* الشريط الملون الجانبي */}
      <div className={`w-1.5 h-16 rounded-full ${indicatorColor} shrink-0`} />
    </div>
  );
};

export const SalesStatsGrid = ({ stats }: { stats: SalesSummaryStats }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" dir="rtl">
      <SalesStatCard
        title="إجمالي المبيعات المحققة"
        value={stats.grossRevenue.toLocaleString()}
        unit="ريال"
        subBadgeText={`↑ ${stats.grossRevenueTrend} مقارنة بالشهر الماضي`}
        subBadgeStyle="bg-[#DBEAFE] text-[#0057FF]"
        indicatorColor="bg-[#0057FF]"
      />
      <SalesStatCard
        title="صافي الأرباح (بعد التكلفة)"
        value={stats.netProfit.toLocaleString()}
        unit="ريال"
        subBadgeText={`هامش ربح صافي ${stats.profitMarginPercentage}%`}
        subBadgeStyle="bg-[#D1FAE5] text-[#059669]"
        indicatorColor="bg-[#10B981]"
        valueColor="text-[#059669]"
      />
      <SalesStatCard
        title="تحويل تسعيرات الشاصي (VIN)"
        value={`${stats.quotesConversionRate}%`}
        unit={`(${stats.convertedQuotesCount} فاتورة)`}
        subBadgeText="أعلى قناة مبيعات ربحية"
        subBadgeStyle="bg-[#F3E8FF] text-[#9333EA]"
        indicatorColor="bg-[#9333EA]"
      />
      <SalesStatCard
        title="متوسط قيمة الفاتورة (AOV)"
        value={stats.averageOrderValue.toLocaleString()}
        unit="ريال"
        subBadgeText={`نسبة المرتجعات: ${stats.returnsRate}% (منخفضة)`}
        subBadgeStyle="bg-[#FEF3C7] text-[#D97706]"
        indicatorColor="bg-[#F59E0B]"
      />
    </div>
  );
};