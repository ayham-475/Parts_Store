'use client';

import React from 'react';
import Link from 'next/link';
import { Palette, ChevronLeft, Layers } from 'lucide-react';

interface StyleMaterialCard {
  slug: string;
  name: string;
  subtitle: string;
  filterKey: 'style' | 'material';
  filterValue: string;
  badge: string;
  accentBg: string;
}

const STYLES_AND_MATERIALS: StyleMaterialCard[] = [
  {
    slug: 'italian-modern',
    name: 'مودرن إيطالي',
    subtitle: 'خطوط نظيفة وتفاصيل عصرية هادئة',
    filterKey: 'style',
    filterValue: 'مودرن إيطالي',
    badge: 'الأكثر طلباً',
    accentBg: 'from-[#141B29] to-[#23324D]',
  },
  {
    slug: 'royal-majlis',
    name: 'عربي معاصر وملكي',
    subtitle: 'مجالس ضيافة بنقوش فاخرة ومريحة',
    filterKey: 'style',
    filterValue: 'عربي معاصر',
    badge: 'تصميم تراثي مطور',
    accentBg: 'from-[#785032] to-[#A47148]',
  },
  {
    slug: 'neo-classic',
    name: 'نيو كلاسيك',
    subtitle: 'توازن راقٍ بين الفخامة والبساطة',
    filterKey: 'style',
    filterValue: 'نيو كلاسيك فاخر',
    badge: 'للفيلات والقصور',
    accentBg: 'from-[#0F766E] to-[#115E59]',
  },
  {
    slug: 'beech-oak-wood',
    name: 'خشب زان وبلوط',
    subtitle: 'صلابة طبيعية معالجة ضد الرطوبة',
    filterKey: 'material',
    filterValue: 'خشب زان وبلوط',
    badge: 'ضمان 5 سنوات',
    accentBg: 'from-[#6B4423] to-[#8C5A32]',
  },
  {
    slug: 'velvet-boucle',
    name: 'مخمل وبوكلية',
    subtitle: 'أقمشة مقاومة للبقع وسهلة التنظيف',
    filterKey: 'material',
    filterValue: 'مخمل وبوكلية',
    badge: 'ملمس ناعم',
    accentBg: 'from-[#314158] to-[#475569]',
  },
  {
    slug: 'travertine-marble',
    name: 'رخام ترافرتين',
    subtitle: 'أسطح طاولات طبيعية بعروق متفردة',
    filterKey: 'material',
    filterValue: 'رخام ترافرتين',
    badge: 'فخامة طبيعية',
    accentBg: 'from-[#9A6F26] to-[#C8922D]',
  },
  {
    slug: 'walnut-executive',
    name: 'خشب جوز طبيعي',
    subtitle: 'دفء لوني لمكاتب المدراء والغرف',
    filterKey: 'material',
    filterValue: 'خشب جوز طبيعي',
    badge: 'مكاتب وصالات',
    accentBg: 'from-[#3E2723] to-[#5D4037]',
  },
  {
    slug: 'outdoor-rattan',
    name: 'راتان مقاوم للشمس',
    subtitle: 'تحمل عالٍ للحدائق والتراسات المكشوفة',
    filterKey: 'material',
    filterValue: 'راتان مقاوم للشمس',
    badge: 'جلسات خارجية',
    accentBg: 'from-[#1B4332] to-[#2D6A4F]',
  },
];

export default function CarBrandsSection() {
  return (
    <section className="py-12 md:py-16 bg-white" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FDF8EE] text-[#9A6F26] text-xs font-extrabold mb-3">
              <Palette className="w-3.5 h-3.5" />
              <span>الخامات والمدارس التصميمية</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#141B29]">
              اختر الطراز والخامة التي تعبّر عن ذوقك
            </h2>
            <p className="text-sm text-[#4A5568] mt-1.5">
              تصفح القطع بناءً على نوع الخشب أو النسيج أو المدرسة المعمارية للديكور
            </p>
          </div>

          <Link
            href="/brands"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F766E] hover:text-[#115E59] bg-[#FAF8F5] px-4 py-2.5 rounded-xl border border-[#E5DDD0] transition-all self-start sm:self-auto"
          >
            <span>دليل الخامات والطرازات</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
          {STYLES_AND_MATERIALS.map((item) => (
            <Link
              key={item.slug}
              href={`/products?${item.filterKey}=${encodeURIComponent(item.filterValue)}`}
              className="group relative rounded-2xl overflow-hidden border border-[#E5DDD0] bg-[#FAF8F5] p-4 sm:p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between min-h-[140px]"
            >
              <div
                className={`absolute top-0 right-0 left-0 h-1.5 bg-linear-to-l ${item.accentBg}`}
              />

              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-white border border-[#E5DDD0] text-[#9A6F26]">
                    <Layers className="w-3 h-3" />
                    {item.badge}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-[#141B29] group-hover:text-[#0F766E] transition-colors">
                  {item.name}
                </h3>
                <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>

              <div className="mt-4 flex items-center text-xs font-bold text-[#141B29] group-hover:text-[#C8922D] transition-colors">
                <span>استعرض القطع</span>
                <ChevronLeft className="w-4 h-4 mr-1 transition-transform group-hover:-translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
