'use client';

import React from 'react';
import Link from 'next/link';
import {
  Disc,
  Droplets,
  Zap,
  Snowflake,
  BatteryCharging,
  Activity,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

export interface MaintenanceCategoryItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  partsCountText: string;
  badgeText?: string;
  iconKey: 'brakes' | 'filters' | 'ignition' | 'cooling' | 'battery' | 'suspension';
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export interface QuickMaintenanceCategoriesProps {
  categories?: MaintenanceCategoryItem[];
  activeVehicleLabel?: string;
  onSelectCategory?: (category: MaintenanceCategoryItem) => void;
}

const DEFAULT_CATEGORIES: MaintenanceCategoryItem[] = [
  {
    id: 'cat-brakes',
    slug: 'brakes',
    title: 'فرامل وهوبات',
    subtitle: 'فحمات أمامية وخلفية، هوبات، وحساسات ABS',
    partsCountText: '+320 قطعة متوفرة',
    badgeText: 'الأكثر طلباً',
    iconKey: 'brakes',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-600',
    accentBorder: 'hover:border-rose-300',
  },
  {
    id: 'cat-filters',
    slug: 'filters-oils',
    title: 'فلاتر وزيوت',
    subtitle: 'فلتر زيت، فلتر هواء، فلتر مكيف، وزيوت تخليقية',
    partsCountText: '+540 قطعة متوفرة',
    badgeText: 'صيانة دورية',
    iconKey: 'filters',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-600',
    accentBorder: 'hover:border-amber-300',
  },
  {
    id: 'cat-ignition',
    slug: 'spark-ignition',
    title: 'بواجي وكهرباء',
    subtitle: 'بواجي إيريديوم، كويلات إشعال، وحساسات المحرك',
    partsCountText: '+280 قطعة متوفرة',
    iconKey: 'ignition',
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-600',
    accentBorder: 'hover:border-sky-300',
  },
  {
    id: 'cat-cooling',
    slug: 'cooling-ac',
    title: 'تبريد وتكييف',
    subtitle: 'رديترات، طرمبات ماء، كمبروسرات، وترموستات',
    partsCountText: '+190 قطعة متوفرة',
    iconKey: 'cooling',
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-600',
    accentBorder: 'hover:border-cyan-300',
  },
  {
    id: 'cat-battery',
    slug: 'batteries-belts',
    title: 'بطاريات وسيور',
    subtitle: 'بطاريات جافة، سير مكينة، وشدادات وبكرات',
    partsCountText: '+150 قطعة متوفرة',
    iconKey: 'battery',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    accentBorder: 'hover:border-emerald-300',
  },
  {
    id: 'cat-suspension',
    slug: 'suspension',
    title: 'مساعدات وعفشة',
    subtitle: 'مساعدات، مقصات، جوزات، وأذرعة توازن',
    partsCountText: '+410 قطعة متوفرة',
    iconKey: 'suspension',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-600',
    accentBorder: 'hover:border-indigo-300',
  },
];

function renderCategoryIcon(key: MaintenanceCategoryItem['iconKey']) {
  switch (key) {
    case 'brakes':
      return <Disc className="w-6 h-6" />;
    case 'filters':
      return <Droplets className="w-6 h-6" />;
    case 'ignition':
      return <Zap className="w-6 h-6" />;
    case 'cooling':
      return <Snowflake className="w-6 h-6" />;
    case 'battery':
      return <BatteryCharging className="w-6 h-6" />;
    case 'suspension':
      return <Activity className="w-6 h-6" />;
  }
}

export function QuickMaintenanceCategories({
  categories = DEFAULT_CATEGORIES,
  activeVehicleLabel,
  onSelectCategory,
}: QuickMaintenanceCategoriesProps) {
  return (
    <section className="py-10 sm:py-14 bg-white font-sans" dir="rtl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* ترويسة القسم */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#0057FF] mb-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>تصفّح حسب نوع الصيانة</span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-black text-slate-900 leading-tight">
              ما الذي تحتاجه سيارتك اليوم؟
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">
              {activeVehicleLabel
                ? `اختر القسم لعرض القطع المتوافقة مباشرة مع (${activeVehicleLabel})`
                : 'اختر نظام السيارة للوصول الفوري للقطع الاستهلاكية والميكانيكية المضمونة'}
            </p>
          </div>

          <Link
            href="/search"
            className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-slate-700 hover:text-[#0057FF] transition-colors self-start sm:self-auto"
          >
            <span>تصفح جميع الأقسام</span>
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          </Link>
        </div>

        {/* شبكة البطاقات */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5 sm:gap-4">
          {categories.map((cat) => {
            const href = `/search?category=${encodeURIComponent(cat.slug)}`;

            const cardContent = (
              <div
                className={`group h-full bg-[#F8FAFC] hover:bg-white rounded-2xl border border-slate-200/85 ${cat.accentBorder} hover:shadow-[0_12px_28px_rgba(15,23,42,0.06)] transition-all duration-300 p-4 flex flex-col justify-between text-right`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl ${cat.accentBg} ${cat.accentText} flex items-center justify-center group-hover:scale-105 transition-transform`}
                    >
                      {renderCategoryIcon(cat.iconKey)}
                    </div>

                    {cat.badgeText && (
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 text-[10px] font-black">
                        {cat.badgeText}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm sm:text-[15px] font-black text-slate-900 group-hover:text-[#0057FF] transition-colors mb-1">
                    {cat.title}
                  </h3>
                  <p className="text-[11.5px] font-semibold text-slate-500 leading-relaxed line-clamp-2 mb-3">
                    {cat.subtitle}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-[11px] font-extrabold text-slate-600">
                  <span>{cat.partsCountText}</span>
                  <ArrowLeft className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0057FF] group-hover:-translate-x-1 transition-all" />
                </div>
              </div>
            );

            if (onSelectCategory) {
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className="text-right cursor-pointer"
                >
                  {cardContent}
                </button>
              );
            }

            return (
              <Link key={cat.id} href={href} className="block">
                {cardContent}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}