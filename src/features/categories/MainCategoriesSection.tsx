'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Sparkles, ArrowLeft } from 'lucide-react';
import { MAIN_CATEGORIES } from '../data/landingData';
import { CategoryIcon } from '../../Components/shared/CategoryIcons';
import { CategoryId } from '../../types/landing';

export default function MainCategoriesSection() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('bedrooms');
  const selectedCategory =
    MAIN_CATEGORIES.find((c) => c.id === activeCategory) || MAIN_CATEGORIES[0];

  return (
    <section
      id="categories"
      className="py-12 md:py-16 bg-[#FAF8F5] border-y border-[#E5DDD0]/60"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* رأس القسم */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8922D]/15 text-[#9A6F26] text-xs font-extrabold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>تصفح حسب الغرفة والتصميم</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#141B29]">
              أقسام الأثاث والديكور الفاخر
            </h2>
            <p className="text-sm text-[#4A5568] mt-1.5">
              اختر القسم للانتقال مباشرة إلى التشكيلة المتوفرة بمقاسات وخامات متعددة
            </p>
          </div>

          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F766E] hover:text-[#115E59] bg-white px-4 py-2.5 rounded-xl border border-[#E5DDD0] shadow-xs transition-all self-start sm:self-auto"
          >
            <span>استعراض جميع الأقسام</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        {/* شبكة الأقسام الرئيسية (متجاوبة للهاتف والتابلت والكمبيوتر) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {MAIN_CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <Link
                key={category.id}
                href={`/products?category=${category.categoryId}`}
                onMouseEnter={() => setActiveCategory(category.id)}
                onFocus={() => setActiveCategory(category.id)}
                className={`group relative rounded-2xl p-3.5 sm:p-4 text-center transition-all duration-200 border flex flex-col items-center justify-between ${
                  isActive
                    ? 'bg-white border-[#C8922D] shadow-md -translate-y-0.5 ring-2 ring-[#C8922D]/15'
                    : 'bg-white/90 border-[#E5DDD0] hover:border-[#C8922D]/70 hover:bg-white hover:shadow-sm'
                }`}
              >
                {category.isFeatured && (
                  <span className="absolute -top-2 right-2 bg-[#141B29] text-[#FDE68A] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                    مميز
                  </span>
                )}

                <div className="mb-2.5 transition-transform duration-200 group-hover:scale-105">
                  <CategoryIcon id={category.id} />
                </div>

                <div className="w-full">
                  <h3 className="text-xs sm:text-sm font-extrabold text-[#141B29] leading-snug line-clamp-1">
                    {category.title}
                  </h3>
                  <p className="text-[11px] font-bold text-[#0F766E] mt-1">
                    {category.countText}
                  </p>
                  {category.subtitle && (
                    <p className="text-[10px] text-[#64748B] mt-0.5 line-clamp-1 hidden sm:block">
                      {category.subtitle}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* شريط معاينة سريعة للقسم المختار */}
        {selectedCategory && (
          <div className="mt-6 bg-white rounded-2xl border border-[#E5DDD0] p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-[#E5DDD0] bg-[#FAF8F5] shrink-0">
                <img
                  src={selectedCategory.imageUrl || '/furniture/sofa-velvet.jpg'}
                  alt={selectedCategory.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-base sm:text-lg font-black text-[#141B29]">
                    {selectedCategory.title}
                  </h4>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EEF6F4] text-[#0F766E]">
                    {selectedCategory.countText}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#4A5568] mt-1">
                  {selectedCategory.subtitle || 'تصاميم عصرية وخامات مضمونة مع خدمة التوصيل والتركيب المنزلي'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <Link
                href="/rfq"
                className="px-4 py-2.5 rounded-xl border border-[#D4C8B4] text-xs sm:text-sm font-bold text-[#141B29] hover:bg-[#FAF8F5] transition-colors"
              >
                طلب تفصيل خاص
              </Link>
              <Link
                href={`/products?category=${selectedCategory.categoryId}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141B29] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-bold transition-colors shadow-xs"
              >
                <span>تصفح {selectedCategory.title}</span>
                <ArrowLeft className="w-4 h-4 text-[#FBBF24]" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
