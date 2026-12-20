'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MAIN_CATEGORIES, CategoryId } from '../data/landingData';
import { CategoryIcon } from '../../Components/shared/CategoryIcons';

export default function MainCategoriesSection() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('engines');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const handleScroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const distance = direction === 'left' ? -280 : 280;
    scrollContainerRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  };

  return (
    <section
      className="relative z-20 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16 pb-10 sm:pb-16"
      dir="rtl"
    >
      <div className="bg-white rounded-[22px] sm:rounded-[28px] shadow-xl shadow-slate-900/5 border border-slate-100 p-5 sm:p-7 md:p-9">
        {/* ================= ترويسة القسم ================= */}
        <div className="flex items-start sm:items-center justify-between gap-3 mb-6 sm:mb-8">
          <div className="flex items-start gap-2.5 sm:gap-3.5 text-right">
            <span className="w-1.5 h-9 sm:h-11 rounded-full bg-[#DC2626] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-[19px] sm:text-[24px] font-black text-[#0F172A] leading-tight">
                تصفح الأقسام الرئيسية
              </h2>
              <p className="text-[12px] sm:text-[13.5px] font-semibold text-slate-500 mt-1">
                اختر القسم المطلوب للوصول السريع إلى آلاف قطع الغيار الأصلية
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* أزرار التمرير السريع في التابلت والحاسوب */}
            <div className="hidden md:flex items-center gap-1.5 ml-1">
              <button
                type="button"
                onClick={() => handleScroll('right')}
                aria-label="التمرير لليمين"
                className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll('left')}
                aria-label="التمرير لليسار"
                className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <Link
              href="/categories"
              className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-zinc-50 hover:bg-red-50 border border-zinc-200 hover:border-red-200 transition-colors group shrink-0"
            >
              <span className="text-[11.5px] sm:text-[12.5px] font-extrabold text-[#18181B]">
                <span className="sm:hidden">عرض الكل</span>
                <span className="hidden sm:inline">عرض كل الأقسام</span>
              </span>
              <span className="w-5 h-5 rounded-full bg-[#DC2626] text-white flex items-center justify-center group-hover:-translate-x-0.5 transition-transform">
                <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
            </Link>
          </div>
        </div>

        {/* ================= السكرول الأفقي التفاعلي ================= */}
        <div
          ref={scrollContainerRef}
          className="flex flex-nowrap items-stretch overflow-x-auto w-full gap-3 sm:gap-4 pb-2 scroll-smooth snap-x snap-mandatory [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {MAIN_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`group shrink-0 snap-start flex flex-col items-center justify-between p-4 sm:p-5 rounded-2xl transition-all cursor-pointer text-center min-w-[132px] sm:min-w-[155px] md:min-w-[170px] active:scale-[0.98] ${
                  isSelected
                    ? 'bg-red-50/70 border-2 border-[#DC2626] shadow-md shadow-red-600/10'
                    : 'bg-white border border-slate-200/90 hover:border-[#0EA5E9]/60 hover:shadow-sm'
                }`}
              >
                <div className="my-1 sm:my-2 group-hover:scale-105 transition-transform">
                  <CategoryIcon id={cat.id} />
                </div>

                <h3 className="text-[13.5px] sm:text-[15.5px] font-black text-[#0F172A] mt-2.5 sm:mt-3 mb-1.5 sm:mb-2 whitespace-nowrap">
                  {cat.title}
                </h3>

                <span
                  dir="ltr"
                  className={`px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10.5px] sm:text-[11.5px] font-extrabold transition-colors ${
                    isSelected
                      ? 'bg-[#E0F2FE] text-[#0284C7]'
                      : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200/70'
                  }`}
                >
                  {cat.countText}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}