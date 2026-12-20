'use client';

import React, { useState } from 'react';
import { Ruler, ShieldCheck, ZoomIn, X } from 'lucide-react';
import { ProductDimensions, ProductMediaItem } from '../types';

interface ProductGalleryProps {
  media: ProductMediaItem[];
  productName: string;
  dimensionsCm: ProductDimensions;
  styleName?: string;
}

export function ProductGallery({
  media,
  productName,
  dimensionsCm,
  styleName,
}: ProductGalleryProps) {
  const safeMedia =
    media.length > 0
      ? media
      : [
          {
            id: 'fallback',
            url: '/furniture/sofa-velvet.jpg',
            type: 'seller_photo' as const,
            title: productName,
            emojiFallback: '🛋️',
          },
        ];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const activeMedia = safeMedia[selectedIndex] || safeMedia[0];

  return (
    <div className="space-y-4" dir="rtl">
      {/* الصورة الرئيسية */}
      <div className="relative rounded-3xl overflow-hidden bg-white border border-[#E5DDD0] shadow-sm group">
        <div className="aspect-4/3 w-full bg-[#FAF8F5] overflow-hidden">
          <img
            src={activeMedia.url}
            alt={activeMedia.title || productName}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        {/* شارات أعلى الصورة */}
        <div className="absolute top-4 right-4 flex flex-wrap gap-2">
          {styleName && (
            <span className="px-3 py-1 rounded-full bg-[#141B29]/85 text-[#FDE68A] text-xs font-extrabold backdrop-blur-xs">
              {styleName}
            </span>
          )}
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0F766E]/90 text-white text-xs font-bold backdrop-blur-xs">
            <ShieldCheck className="w-3.5 h-3.5" />
            تصوير واقعي معتمد
          </span>
        </div>

        {/* زر التكبير */}
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="تكبير الصورة"
          className="absolute top-4 left-4 w-10 h-10 rounded-xl bg-white/90 hover:bg-white text-[#141B29] shadow-md flex items-center justify-center transition-colors cursor-pointer"
        >
          <ZoomIn className="w-5 h-5" />
        </button>

        {/* شريط الأبعاد الهندسية أسفل الصورة */}
        <div className="bg-[#FAF8F5] border-t border-[#E5DDD0] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#141B29]">
          <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
            <Ruler className="w-4 h-4" />
            الأبعاد الدقيقة للقطعة:
          </span>
          <span className="font-mono text-[#141B29]">
            العرض {dimensionsCm.width} سم × العمق {dimensionsCm.depth} سم × الارتفاع{' '}
            {dimensionsCm.height} سم
          </span>
        </div>
      </div>

      {/* الصور المصغرة */}
      {safeMedia.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
          {safeMedia.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`relative aspect-square rounded-2xl overflow-hidden border-2 transition-all cursor-pointer bg-white ${
                  isSelected
                    ? 'border-[#C8922D] ring-2 ring-[#C8922D]/20'
                    : 'border-[#E5DDD0] hover:border-[#C8922D]/60 opacity-80 hover:opacity-100'
                }`}
              >
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* نافذة المعاينة المكبرة */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#0D1B2A] rounded-3xl overflow-hidden border border-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute top-3 left-3 z-10 w-10 h-10 rounded-full bg-white text-[#141B29] flex items-center justify-center shadow-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={activeMedia.url}
              alt={activeMedia.title || productName}
              className="w-full max-h-[80vh] object-contain"
            />
            <div className="p-4 text-center text-sm font-bold text-white bg-[#141B29]">
              {productName} — {activeMedia.title}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
