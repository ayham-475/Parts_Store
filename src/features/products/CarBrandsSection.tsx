'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface CarBrand {
  id: number;
  slug: string;
  nameAr: string;
  nameEn: string;
  logoPath: string;
}

const CarBrandsSection = () => {
  const brands: CarBrand[] = [
    { id: 1, slug: 'toyota', nameAr: 'تويوتا', nameEn: 'TOYOTA', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/9/9d/Toyota_carlogo.svg' },
    { id: 2, slug: 'nissan', nameAr: 'نيسان', nameEn: 'NISSAN', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/2/22/Nissan_2020_logo.svg' },
    { id: 3, slug: 'hyundai', nameAr: 'هيونداي', nameEn: 'HYUNDAI', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Hyundai_Motor_Company_logo.svg' },
    { id: 4, slug: 'kia', nameAr: 'كيا', nameEn: 'KIA', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/4/47/KIA_logo2.svg' },
    { id: 5, slug: 'ford', nameAr: 'فورد', nameEn: 'FORD', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/a/a0/Ford_Motor_Company_Logo.svg' },
    { id: 6, slug: 'chevrolet', nameAr: 'شيفروليه', nameEn: 'CHEVROLET', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/1/1e/Chevrolet-logo.png' },
    { id: 7, slug: 'honda', nameAr: 'هوندا', nameEn: 'HONDA', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Honda_Logo.svg' },
    { id: 8, slug: 'mazda', nameAr: 'مازدا', nameEn: 'MAZDA', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Mazda_Logo.png' },
    { id: 9, slug: 'mercedes', nameAr: 'مرسيدس', nameEn: 'MERCEDES', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/9/90/Mercedes-Logo.svg' },
    { id: 10, slug: 'bmw', nameAr: 'بي إم دبليو', nameEn: 'BMW', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/f/f4/BMW_logo_%28gray%29.svg' },
    { id: 11, slug: 'lexus', nameAr: 'لكزس', nameEn: 'LEXUS', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Lexus_Division_emblem.svg' },
    { id: 12, slug: 'mitsubishi', nameAr: 'ميتسوبيشي', nameEn: 'MITSUBISHI', logoPath: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Mitsubishi_logo.svg' },
  ];

  return (
    <section className="bg-white py-10 sm:py-14 border-t border-slate-100" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* عنوان القسم */}
        <div className="flex items-end justify-between gap-3 mb-6 sm:mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-black text-slate-900 leading-tight mb-1">
              تسوق حسب الماركة
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm font-medium">
              تصفح قطع الغيار حسب الشركة المصنعة لسيارتك
            </p>
          </div>

          <Link
            href="/brands"
            className="text-[#DC2626] hover:text-[#B91C1C] font-extrabold text-xs sm:text-[13px] flex items-center gap-1 sm:gap-1.5 transition-colors group shrink-0 py-1"
          >
            <span>عرض كل الماركات</span>
            <ArrowLeft
              size={15}
              className="transition-transform group-hover:-translate-x-1"
              strokeWidth={2.5}
            />
          </Link>
        </div>

        {/* شبكة الماركات المتجاوبة: 3 أعمدة في الجوال، 4 في التابلت الصغير، 6 في التابلت الأفقي والحاسوب */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 sm:gap-4">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="group relative h-24 sm:h-28 bg-white border border-zinc-200 rounded-2xl p-2.5 sm:p-3 flex flex-col items-center justify-center gap-2 cursor-pointer overflow-hidden transition-all duration-300 hover:border-[#DC2626]/60 hover:shadow-[0_10px_24px_-8px_rgba(220,38,38,0.18)] sm:hover:-translate-y-0.5 active:scale-[0.97]"
              title={`${brand.nameAr} (${brand.nameEn})`}
            >
              {/* حاوية الشعار: واضحة بالكامل في الجوال وتفاعلية في الحاسوب */}
              <div className="relative w-12 h-9 sm:w-14 sm:h-11 flex items-center justify-center transition-all duration-300 opacity-95 grayscale-0 sm:opacity-70 sm:grayscale sm:group-hover:opacity-100 sm:group-hover:grayscale-0 sm:group-hover:scale-105">
                <img
                  src={brand.logoPath}
                  alt={brand.nameAr}
                  loading="lazy"
                  className="object-contain w-full h-full"
                />
              </div>

              {/* الاسم العربي للماركة لسهولة القراءة على الهواتف */}
              <span className="text-[11.5px] sm:text-xs font-extrabold text-zinc-700 group-hover:text-[#DC2626] transition-colors text-center leading-none">
                {brand.nameAr}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CarBrandsSection;