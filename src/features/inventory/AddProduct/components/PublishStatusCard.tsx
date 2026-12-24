'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';

interface PublishStatusCardProps {
  isActive: boolean;
  channels: {
    online_store: boolean;
    pos: boolean;
  };
  onToggleActive: (nextValue: boolean) => void;
  onToggleChannel: (channel: 'online_store' | 'pos') => void;
}

export const PublishStatusCard = ({
  isActive,
  channels,
  onToggleActive,
  onToggleChannel,
}: PublishStatusCardProps) => {
  return (
    <section className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 space-y-4">
      <h2 className="text-[15px] font-black text-[#0F172A]">
        حالة النشر والرؤية
      </h2>

      {/* مفتاح التبديل (نشط ومعروض في المتجر) */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-bold text-slate-700">
          نشط ومعروض في المتجر
        </span>

        <button
          type="button"
          role="switch"
          aria-checked={isActive}
          onClick={() => onToggleActive(!isActive)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer ${
            isActive ? 'bg-[#0F6D56]' : 'bg-slate-300'
          }`}
        >
          <span
            className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
              isActive ? '-translate-x-5.5' : '-translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* قنوات العرض */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#F8FAFB] border border-slate-200/80">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11.5px] font-bold text-slate-500 ml-1">
            قنوات العرض
          </span>

          <button
            type="button"
            onClick={() => onToggleChannel('online_store')}
            className={`px-2 py-0.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
              channels.online_store
                ? 'bg-white border-slate-200 text-slate-700 shadow-2xs'
                : 'bg-transparent border-transparent text-slate-400 line-through'
            }`}
          >
            المتجر الإلكتروني
          </button>

          <button
            type="button"
            onClick={() => onToggleChannel('pos')}
            className={`px-2 py-0.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
              channels.pos
                ? 'bg-white border-slate-200 text-slate-700 shadow-2xs'
                : 'bg-transparent border-transparent text-slate-400 line-through'
            }`}
          >
            نقطة البيع POS
          </button>
        </div>

        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      </div>

      {/* مؤشر الحالة السفلي */}
      <div
        className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-[12px] font-bold border ${
          isActive
            ? 'bg-[#ECF8F2] border-[#CBE7DB] text-[#0D6B54]'
            : 'bg-amber-50 border-amber-200/80 text-amber-700'
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full ${
            isActive ? 'bg-[#0F6D56]' : 'bg-amber-500'
          }`}
        />
        <span>
          {isActive ? 'جاهز للنشر الفوري' : 'سيُحفظ كمسودة غير مرئية للعملاء'}
        </span>
      </div>
    </section>
  );
};