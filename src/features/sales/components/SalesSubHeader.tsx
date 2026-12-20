'use client';

import React from 'react';
import { Download, Plus, Calendar } from 'lucide-react';
import { SalesTabType, TimeRangeType } from '../types';

interface SalesSubHeaderProps {
  activeTab: SalesTabType;
  onTabChange: (tab: SalesTabType) => void;
  timeRange: TimeRangeType;
  onTimeRangeChange: (range: TimeRangeType) => void;
}

export const SalesSubHeader = ({
  activeTab,
  onTabChange,
  timeRange,
  onTimeRangeChange,
}: SalesSubHeaderProps) => {
  return (
    <div className="flex items-center justify-between gap-4" dir="rtl">
      
      {/* التبويبات الكبسولية (يمين) */}
      <div className="bg-[#EAEFF5] p-1.5 rounded-xl flex items-center gap-1 border border-slate-200/60">
        <button
          type="button"
          onClick={() => onTabChange('overview')}
          className={`px-4 py-2 rounded-lg text-[13px] font-black transition-all cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-white text-[#0057FF] shadow-xs'
              : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          تحليلات المبيعات والربحية
        </button>

        <button
          type="button"
          onClick={() => onTabChange('invoices')}
          className={`px-4 py-2 rounded-lg text-[13px] font-black transition-all cursor-pointer ${
            activeTab === 'invoices'
              ? 'bg-white text-[#0057FF] shadow-xs'
              : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          سجل الفواتير والتحصيل
        </button>

        <button
          type="button"     
          onClick={() => onTabChange('quotes-conversion')}
          className={`px-4 py-2 rounded-lg text-[13px] font-black transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'quotes-conversion'
              ? 'bg-white text-[#0057FF] shadow-xs'
              : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          <span>مبيعات التسعيرات (Quotes)</span>
          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#0057FF] text-[10px] font-black">
            68.5%
          </span>
        </button>
        
      </div>
      {/* الفلاتر الزمنية وأزرار الإجراءات (يسار) */}
      <div className="flex flex-wrap items-center ">
        
        {/* محدد النطاق الزمني السريع */}
        <div className="bg-white border border-slate-200 rounded-xl p-1 flex items-center gap-1 shadow-2xs">
          {[
            { id: 'today', label: 'اليوم' },
            { id: 'week', label: 'أسبوع' },
            { id: 'month', label: 'هذا الشهر' },
            { id: 'year', label: 'السنة' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onTimeRangeChange(item.id as TimeRangeType)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-black transition-all cursor-pointer ${
                timeRange === item.id
                  ? 'bg-[#0A1128] text-[#FDE047]'
                  : 'text-slate-500 hover:text-[#0F172A]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-[13px] font-black text-[#0F172A] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
        >
          <Download className="w-4 h-4 text-slate-600" />
          <span>تصدير التقرير المالي</span>
        </button>

        <button
          type="button"
          className="flex items-center gap-2 px-5 py-2.5 bg-[#0057FF] hover:bg-blue-700 text-white rounded-xl text-[13px] font-black transition-colors shadow-sm shadow-blue-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>فاتورة مبيعات مباشرة (POS)</span>
        </button>
      </div>


    </div>
  );
};