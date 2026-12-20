'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Star, Plus } from 'lucide-react';

const PRODUCTS = [
  {
    id: 1,
    name: 'أقراص الفرامل',
    price: '75,000 ريال',
    rating: 4.8,
    image: '/اقراص فرامل.webp',
  },
  {
    id: 2,
    name: 'بواجي احتراق',
    price: '45,000 ريال',
    rating: 4.7,
    image: '/بواجي.webp',
  },
  {
    id: 3,
    name: 'فلتر زيت',
    price: '25,000 ريال',
    rating: 4.3,
    image: '/فلاتر.webp',
  },
  {
    id: 4,
    name: 'فلتر هواء',
    price: '30,000 ريال',
    rating: 4.7,
    image: '/فلتر هواء.webp',
  },
];

export const TopSellingProducts = () => {
  return (
    <div
      className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-2xs h-full min-h-[340px] flex flex-col"
      dir="rtl">
        
      {/* ترويسة البطاقة */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-[15px] sm:text-[16px] font-black text-[#0F172A]">
          أكثر المنتجات مبيعاً
        </h3>
        <Link
          href="/dashboard/products"
          className="text-[11.5px] font-extrabold text-blue-600 hover:text-blue-700 flex items-center gap-1 py-1"
        >
          <span>عرض الكل</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* شبكة متجاوبة: 2×2 في الهاتف، و4 أعمدة متجاورة في التابلت والحاسوب */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
        {PRODUCTS.map((product) => (
          <div
            key={product.id}
            className="flex flex-col items-center justify-between p-2.5 sm:p-2 rounded-2xl border border-slate-100 sm:border-transparent hover:border-slate-200 bg-slate-50/40 sm:bg-transparent hover:bg-slate-50/60 transition-all"
          >
            {/* صورة المنتج */}
            <div className="w-full aspect-square max-h-[115px] sm:max-h-none rounded-xl bg-white border border-slate-100 flex items-center justify-center relative overflow-hidden mb-2.5">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 150px"
              />
            </div>

            {/* بيانات المنتج */}
            <div className="text-center w-full flex flex-col flex-1 justify-between">
              <div>
                <h4 className="text-[12px] sm:text-[11.5px] font-black text-slate-800 mb-1 line-clamp-1">
                  {product.name}
                </h4>
                <p className="text-red-600 font-black text-[12px] sm:text-[11.5px] mb-1">
                  {product.price}
                </p>

                <div className="flex items-center justify-center gap-1 mb-2.5">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span className="text-[10.5px] font-bold text-slate-500">
                    {product.rating}
                  </span>
                </div>
              </div>

              <Link
                href={`/dashboard/products/${product.id}`}
                className="w-full h-8 sm:h-8 bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white text-[11px] font-black rounded-xl flex items-center justify-center gap-1 transition-colors active:scale-[0.98]"
              >
                <Plus className="w-3 h-3 stroke-[2.5]" />
                <span>تزويد الكمية</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};