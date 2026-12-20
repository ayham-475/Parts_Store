'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ProductImage } from '../types';

interface ProductGalleryProps {
  images: ProductImage[];
}

export default function ProductGallery({ images }: ProductGalleryProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  return (
    <div className="flex flex-col gap-4">
      {/* الصورة الرئيسية الكبيرة */}
      <div className="relative w-full aspect-[4/3] bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex items-center justify-center overflow-hidden transition-all duration-300">
        <Image
          src={images[activeImageIndex].url}
          alt={images[activeImageIndex].alt}
          fill
          className="object-contain p-4 hover:scale-105 transition-transform duration-500 ease-out"
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
        />
      </div>

      {/* شريط الصور المصغرة */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {images.map((img, index) => {
          const isActive = index === activeImageIndex;
          return (
            <button
              key={img.id}
              onClick={() => setActiveImageIndex(index)}
              className={`relative w-[88px] h-[88px] rounded-xl bg-white flex-shrink-0 flex items-center justify-center overflow-hidden transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'border-2 border-[#0EA5E9] shadow-md ring-2 ring-sky-100 ring-offset-1'
                  : 'border border-slate-200 hover:border-slate-300 hover:shadow-sm opacity-80 hover:opacity-100'
              }`}
              aria-label={`عرض الصورة ${index + 1}`}
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                className="object-contain p-2"
                sizes="88px"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}