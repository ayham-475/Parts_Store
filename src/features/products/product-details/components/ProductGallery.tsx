'use client';

import React, { useState } from 'react';
import {
  ZoomIn,
  X,
  Camera,
  Compass,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { ProductMediaItem } from '../types';

interface ProductGalleryProps {
  media: ProductMediaItem[];
  productName: string;
  oemNumber: string;
}

export const ProductGallery = ({
  media,
  productName,
  oemNumber,
}: ProductGalleryProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const currentItem = media[activeIndex] ?? media[0];
  const isDiagram = currentItem?.type === 'engineering_diagram';

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? media.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === media.length - 1 ? 0 : prev + 1));
  };

  return (
    <>
      <div
        className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-3.5"
        dir="rtl"
      >
        {/* منطقة العرض الرئيسية */}
        <div
          onClick={() => setIsZoomOpen(true)}
          className={`relative h-[270px] sm:h-[340px] rounded-2xl border overflow-hidden flex flex-col items-center justify-center cursor-zoom-in group transition-all ${
            isDiagram
              ? 'bg-gradient-to-br from-[#0A1128] via-[#0F2147] to-[#051C2C] border-blue-900/60 text-white'
              : 'bg-gradient-to-br from-slate-50 via-white to-blue-50/30 border-slate-200/80 text-slate-800'
          }`}
        >
          {/* شارة نوع العرض أعلى اليمين */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
            {isDiagram ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FDE047] text-[#0A1128] text-[11px] font-black shadow">
                <Compass className="w-3.5 h-3.5" />
                <span>مخطط هندسي OEM</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/95 border border-slate-200 text-slate-700 text-[11px] font-black shadow-2xs">
                <Camera className="w-3.5 h-3.5 text-[#0057FF]" />
                <span>صورة فعلية للقطعة</span>
              </span>
            )}
          </div>

          {/* زر التكبير أعلى اليسار */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsZoomOpen(true);
            }}
            aria-label="تكبير الصورة"
            className="absolute top-3 left-3 z-10 w-9 h-9 rounded-xl bg-white/90 hover:bg-white border border-slate-200 text-slate-700 flex items-center justify-center shadow-sm transition-transform group-hover:scale-105 cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          {/* محتوى الصورة أو المخطط الهندسي */}
          {currentItem?.url ? (
            <img
              src={currentItem.url}
              alt={currentItem.title}
              className="w-full h-full object-contain p-6 transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="text-center px-6 space-y-3 select-none">
              <div
                className={`w-28 h-28 sm:w-36 sm:h-36 rounded-3xl mx-auto flex items-center justify-center text-6xl sm:text-7xl transition-transform duration-300 group-hover:scale-110 ${
                  isDiagram
                    ? 'bg-white/10 border border-dashed border-[#FDE047]/50 shadow-inner'
                    : 'bg-white border border-slate-200/80 shadow-md'
                }`}
              >
                {currentItem?.emojiFallback}
              </div>

              <div>
                <p
                  className={`text-[13px] sm:text-[14px] font-black ${
                    isDiagram ? 'text-[#FDE047]' : 'text-slate-800'
                  }`}
                >
                  {currentItem?.title}
                </p>
                <p
                  dir="ltr"
                  className={`text-[11px] font-mono font-bold mt-0.5 ${
                    isDiagram ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  PART NO: {oemNumber}
                </p>
              </div>
            </div>
          )}

          {/* أسهم التنقل السريع */}
          {media.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label="الصورة السابقة"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-slate-200 text-slate-700 flex items-center justify-center shadow opacity-85 hover:opacity-100 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label="الصورة التالية"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-slate-200 text-slate-700 flex items-center justify-center shadow opacity-85 hover:opacity-100 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </>
          )}

          {/* شريط سفلي يوضح ضمان المطابقة */}
          <div
            className={`absolute bottom-2.5 inset-x-3 px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 ${
              isDiagram
                ? 'bg-white/10 text-slate-200'
                : 'bg-slate-900/5 text-slate-600'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>اضغط لمعاينة التفاصيل بحجم كامل</span>
          </div>
        </div>

        {/* شريط الصور المصغرة (Thumbnails) */}
        <div
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          className="flex items-center gap-2.5 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden"
        >
          {media.map((item, idx) => {
            const isSelected = idx === activeIndex;
            const itemIsDiagram = item.type === 'engineering_diagram';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border-2 transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? 'border-[#0057FF] bg-blue-50/50 shadow-2xs'
                    : 'border-slate-200/80 bg-slate-50/60 hover:bg-white'
                }`}
              >
                <span className="text-2xl">{item.emojiFallback}</span>
                <div className="text-right">
                  <span className="block text-[11px] font-black text-[#0F172A] line-clamp-1 max-w-[130px]">
                    {itemIsDiagram ? 'الرسم الهندسي' : `صورة ${idx + 1}`}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">
                    {itemIsDiagram ? 'OEM Diagram' : 'معاينة'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* نافذة التكبير الكاملة (Lightbox Modal) */}
      {isZoomOpen && (
        <div
          dir="rtl"
          onClick={() => setIsZoomOpen(false)}
          className="fixed inset-0 z-[100] bg-[#0A1128]/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-7 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-[15px] font-black text-[#0F172A]">
                  {productName}
                </h3>
                <p className="text-xs font-bold text-slate-500">
                  {currentItem?.title} — <span dir="ltr">{oemNumber}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="h-72 sm:h-96 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-[110px]">
              {currentItem?.url ? (
                <img
                  src={currentItem.url}
                  alt={currentItem.title}
                  className="w-full h-full object-contain p-4"
                />
              ) : (
                <span>{currentItem?.emojiFallback}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};