'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronLeft, Sparkles } from 'lucide-react';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../Components/layout/Footer';
import { MAIN_CATEGORIES } from '../../../features/data/landingData';
import { CategoryIcon } from '../../../Components/shared/CategoryIcons';

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <div className="rounded-3xl bg-[#141B29] text-white p-6 sm:p-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#FDE68A] text-xs font-extrabold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            أقسام المنزل والمشاريع
          </span>
          <h1 className="text-2xl sm:text-4xl font-black">
            استعرض الأثاث حسب الغرفة والوظيفة
          </h1>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl">
            جميع أقسام غرف النوم، الصالونات، المجالس العربية، طاولات الطعام، المكاتب، والديكورات في مكان واحد.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MAIN_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.categoryId}`}
              className="group bg-white rounded-3xl border border-[#E5DDD0] overflow-hidden shadow-xs hover:shadow-xl hover:border-[#C8922D] transition-all flex flex-col"
            >
              <div className="relative h-44 bg-[#FAF8F5] overflow-hidden">
                <img
                  src={cat.imageUrl || '/furniture/sofa-velvet.jpg'}
                  alt={cat.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/95 text-[#0F766E] text-xs font-black">
                  {cat.countText}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="flex items-center gap-3">
                  <CategoryIcon id={cat.id} />
                  <div>
                    <h2 className="text-base font-black text-[#141B29] group-hover:text-[#9A6F26] transition-colors">
                      {cat.title}
                    </h2>
                    <p className="text-xs text-[#64748B] mt-0.5">{cat.subtitle}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-[#141B29]">
                  <span>تصفح المنتجات</span>
                  <ChevronLeft className="w-4 h-4 text-[#C8922D] group-hover:-translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <Footer />
    </main>
  );
}
