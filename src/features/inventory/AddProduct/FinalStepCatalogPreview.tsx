'use client';

import React from 'react';
import {
  Printer,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Barcode,
  Store,
} from 'lucide-react';
import { AddProductFormData } from '../types';

interface FinalStepCatalogPreviewProps {
  formData: AddProductFormData;
  userRole: 'owner' | 'staff';
  onSubmit: () => void;
  submitLabel?: string;
}

const QUALITY_NAMES: Record<string, string> = {
  OES_Genuine: 'أصلي وكالة (OES)',
  OEM: 'أصلي مصنع (OEM)',
  Premium_Aftermarket: 'بديل ممتاز',
  Standard_Aftermarket: 'بديل تجاري',
};

export const FinalStepCatalogPreview = ({
  formData,
  userRole,
  onSubmit,
  submitLabel,
}: FinalStepCatalogPreviewProps) => {
  const primaryImage =
    formData.images.find((i) => i.isPrimary)?.url || formData.images[0]?.url;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" dir="rtl">
      {/* 1. معاينة بطاقة الصنف كما ستظهر للعملاء والورش */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-[#0057FF]" />
            <h3 className="text-[15px] font-black text-[#0F172A]">
              معاينة ظهور الصنف في المتجر للمشترين
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#059669] text-[11px] font-black">
            جاهز للنشر
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 bg-slate-50/70 rounded-2xl p-4 border border-slate-100">
          <div className="w-full sm:w-28 h-28 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
            {primaryImage ? (
              <img
                src={primaryImage}
                alt={formData.nameAr}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xs font-bold text-slate-400">بدون صورة</span>
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded bg-slate-200/80 text-slate-800 text-[10.5px] font-black">
                {formData.manufacturerName}
              </span>
              <span className="px-2 py-0.5 rounded bg-blue-100 text-[#0057FF] text-[10.5px] font-black">
                {QUALITY_NAMES[formData.qualityGrade]}
              </span>
              {formData.warrantyDays > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10.5px] font-black">
                  <ShieldCheck className="w-3 h-3" /> ضمان {formData.warrantyDays} يوم
                </span>
              )}
            </div>

            <h4 className="text-[16px] font-black text-[#0F172A]">
              {formData.nameAr || 'اسم الصنف'}
            </h4>

            <p className="text-xs font-bold text-slate-500" dir="ltr">
              OEM: {formData.displayedPartNumber} • {formData.countryOfManufacture}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
              <div>
                <span className="text-[11px] font-bold text-slate-400 block">
                  سعر البيع
                </span>
                <span className="text-[18px] font-black text-[#0057FF]">
                  {userRole === 'owner'
                    ? `${formData.sellingPriceYer.toLocaleString()} ر.ي`
                    : 'يُحدد من المالك'}
                </span>
              </div>

              <span className="px-3 py-1 rounded-xl bg-emerald-50 text-[#059669] border border-emerald-200 text-xs font-black">
                متوفر: {formData.availableQty} قطعة
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          className="w-full h-12 rounded-xl bg-gradient-to-l from-[#059669] to-[#10B981] hover:opacity-95 text-white text-[14px] font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-[0.99] transition-all cursor-pointer"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>{submitLabel || 'اعتماد وإضافة الصنف إلى المخزون'}</span>
        </button>
      </div>

      {/* 2. معاينة ملصق الباركود الحراري للرف */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
            <Barcode className="w-5 h-5 text-slate-700" />
            <h3 className="text-[15px] font-black text-[#0F172A]">
              ملصق الباركود وموقع الرف (50×30 mm)
            </h3>
          </div>

          <div className="border-2 border-dashed border-slate-300 rounded-2xl p-4 bg-white max-w-[300px] mx-auto text-center space-y-2 shadow-inner">
            <p className="text-[10px] font-extrabold text-slate-400 tracking-widest uppercase">
              GHYAR WAREHOUSE LABEL
            </p>
            <p className="text-[13px] font-black text-[#0F172A] line-clamp-1">
              {formData.nameAr}
            </p>
            <div className="flex items-center justify-center gap-2 text-[11px] font-black">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 text-white">
                <MapPin className="w-3 h-3 text-[#FDE047]" />
                {formData.shelfCode}
              </span>
              <span className="text-slate-600">{formData.warehouseName}</span>
            </div>

            <div className="py-2 flex flex-col items-center">
              <div className="h-10 w-48 bg-[repeating-linear-gradient(90deg,#0F172A_0px,#0F172A_2px,transparent_2px,transparent_5px,#0F172A_5px,#0F172A_8px,transparent_8px,transparent_10px)]" />
              <span
                dir="ltr"
                className="font-mono text-[12px] font-black text-[#0F172A] mt-1 tracking-widest"
              >
                {formData.merchantSku}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="mt-5 w-full h-11 rounded-xl bg-[#0A1128] hover:bg-slate-800 text-white text-[13px] font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4 text-[#FDE047]" />
          <span>طباعة ملصق الباركود الآن</span>
        </button>
      </div>
    </div>
  );
};