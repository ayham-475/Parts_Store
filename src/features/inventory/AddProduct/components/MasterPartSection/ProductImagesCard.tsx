'use client';

import React, { useRef, useState } from 'react';
import { CheckCircle2, ImageIcon, Star, Trash2, Upload } from 'lucide-react';
import type { ProductImageDraft } from '../../types';

interface ProductImagesCardProps {
  images: ProductImageDraft[];
  onAddFiles: (files: FileList | File[]) => void;
  onSetPrimary: (imageId: string) => void;
  onRemoveImage: (imageId: string) => void;
  onUpdateAlt: (imageId: string, altText: string) => void;
}

export const ProductImagesCard = ({
  images,
  onAddFiles,
  onSetPrimary,
  onRemoveImage,
  onUpdateAlt,
}: ProductImagesCardProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const primaryImage = images.find((img) => img.is_primary) || images[0] || null;

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddFiles(e.dataTransfer.files);
    }
  };

  return (
    <section
      id="section-images"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-black text-[#0F172A]">صور المنتج</h2>
        <span className="text-[11px] font-bold text-slate-400">
          {images.length} {images.length === 1 ? 'صورة' : 'صور'}
        </span>
      </div>

      {/* منطقة السحب والإفلات */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed px-4 py-7 text-center transition-all cursor-pointer select-none ${
          isDragging
            ? 'border-[#0F6D56] bg-[#E2F4EC] scale-[0.995]'
            : 'border-[#A7D8C5] bg-[#F2FAF6] hover:bg-[#E9F6F0] hover:border-[#0F6D56]/70'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onAddFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />

        <div className="w-10 h-10 rounded-xl bg-white/90 border border-[#CBE7DB] text-[#0F6D56] mx-auto flex items-center justify-center shadow-xs mb-2.5">
          <Upload className="w-5 h-5" strokeWidth={2.2} />
        </div>

        <p className="text-[13px] font-extrabold text-[#0D6B54]">
          اسحب الصور هنا أو تصفح الملفات
        </p>
        <p className="text-[11px] font-semibold text-slate-500 mt-1">
          PNG, JPG, WEBP حتى 5 ميجابايت
        </p>
      </div>

      {/* شبكة المصغّرات (3 أعمدة) */}
      {images.length > 0 ? (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2.5">
            {images.map((img) => (
              <div
                key={img.id}
                onClick={() => onSetPrimary(img.id)}
                className={`group relative aspect-square rounded-xl overflow-hidden bg-[#F8FAFB] cursor-pointer transition-all ${
                  img.is_primary
                    ? 'border-2 border-[#0F6D56] ring-2 ring-[#0F6D56]/15'
                    : 'border border-slate-200 hover:border-[#0F6D56]/50'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.previewUrl}
                  alt={img.alt_text || 'صورة المنتج'}
                  className="w-full h-full object-contain p-1.5"
                />

                {img.is_primary ? (
                  <div className="absolute top-1.5 inset-x-1.5 flex items-center justify-between px-2 py-0.5 rounded-md bg-[#EBF7F2]/95 border border-[#BDE2D4] text-[#0D6B54] text-[10px] font-black shadow-xs">
                    <span>رئيسية</span>
                    <CheckCircle2 className="w-3 h-3 text-[#0F6D56]" />
                  </div>
                ) : (
                  <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span
                      title="تعيين كصورة رئيسية"
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-slate-900/75 text-white text-[9.5px] font-bold"
                    >
                      <Star className="w-2.5 h-2.5" />
                      <span>رئيسية</span>
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveImage(img.id);
                  }}
                  aria-label="حذف الصورة"
                  className="absolute bottom-1.5 left-1.5 w-6 h-6 rounded-lg bg-white/90 hover:bg-rose-500 text-slate-600 hover:text-white border border-slate-200/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-xs cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {/* النص البديل للصورة الرئيسية */}
          {primaryImage && (
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500">
                النص البديل للصورة الرئيسية (SEO / Alt Text)
              </label>
              <input
                type="text"
                value={primaryImage.alt_text}
                onChange={(e) => onUpdateAlt(primaryImage.id, e.target.value)}
                placeholder="وصف مختصر للصورة الرئيسية..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200/90 bg-[#FAFCFB] text-[12px] font-semibold text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0F6D56]"
              />
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-50 border border-slate-100 text-[11.5px] font-semibold text-slate-400">
          <ImageIcon className="w-4 h-4" />
          <span>لم تُرفع صور بعد — انقر بالأعلى لإضافة صور القطعة</span>
        </div>
      )}
    </section>
  );
};