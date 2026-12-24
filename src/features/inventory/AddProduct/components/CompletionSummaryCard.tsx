'use client';

import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';

export interface CompletionItem {
  id: string;
  label: string;
  completed: boolean;
  targetSectionId: string;
}

interface CompletionSummaryCardProps {
  items: CompletionItem[];
}

export const CompletionSummaryCard = ({ items }: CompletionSummaryCardProps) => {
  const completedCount = items.filter((item) => item.completed).length;
  const percentage = Math.round((completedCount / items.length) * 100);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-black text-[#0F172A]">
          ملخص واكتمال البيانات
        </h2>
        <span className="text-[12.5px] font-black text-[#0F6D56]">
          {percentage}% مكتمل
        </span>
      </div>

      {/* شريط التقدم الزمردي */}
      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#0F6D56] transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* قائمة التحقق التفاعلية */}
      <ul className="space-y-2.5 pt-1">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => scrollToSection(item.targetSectionId)}
              className="w-full flex items-center justify-between gap-2 text-right group cursor-pointer"
            >
              <span
                className={`text-[12.5px] font-bold transition-colors ${
                  item.completed
                    ? 'text-slate-700 group-hover:text-[#0F6D56]'
                    : 'text-slate-400 group-hover:text-slate-600'
                }`}
              >
                {item.label}{' '}
                <span className="font-semibold text-[11.5px] text-slate-400">
                  ({item.completed ? 'مكتمل' : 'ناقص'})
                </span>
              </span>

              {item.completed ? (
                <CheckCircle2 className="w-4.5 h-4.5 text-[#0F6D56] shrink-0 fill-[#EBF7F2]" />
              ) : (
                <Circle className="w-4.5 h-4.5 text-slate-300 shrink-0" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};