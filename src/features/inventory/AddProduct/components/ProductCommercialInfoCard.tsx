'use client';

import React from 'react';
import { RefreshCw, ChevronDown } from 'lucide-react';
import { PART_BRANDS } from '../mockData';
import type {
  AddProductFormState,
  FormValidationErrors,
  PartCondition,
  QualityGrade,
} from '../types';

interface ProductCommercialInfoCardProps {
  form: AddProductFormState;
  errors: FormValidationErrors;
  onChange: <K extends keyof AddProductFormState>(
    field: K,
    value: AddProductFormState[K]
  ) => void;
  onAutoGenerateSku: () => void;
}

const CONDITION_OPTIONS: { value: PartCondition; label: string }[] = [
  { value: 'new_original', label: 'أصلي جديد' },
  { value: 'new_aftermarket', label: 'تجاري / بديل' },
  { value: 'used', label: 'مستعمل' },
  { value: 'refurbished', label: 'مجدّد' },
];

const QUALITY_OPTIONS: { value: QualityGrade; label: string }[] = [
  { value: 'genuine', label: 'أصلي وكالة (Genuine)' },
  { value: 'oem', label: 'جودة ممتازة (OEM)' },
  { value: 'premium_aftermarket', label: 'تجاري معتمد' },
  { value: 'standard_aftermarket', label: 'تجاري قياسي' },
  { value: 'economy', label: 'اقتصادي' },
];

export const ProductCommercialInfoCard = ({
  form,
  errors,
  onChange,
  onAutoGenerateSku,
}: ProductCommercialInfoCardProps) => {
  return (
    <section
      id="section-commercial-info"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 sm:p-6 space-y-4"
    >
      <div className="pb-3 border-b border-slate-100">
        <h2 className="text-[15.5px] font-black text-[#0F172A]">
          2. البيانات التجارية للمنتج
        </h2>
      </div>

      {/* اسم المنتج بالعربية */}
      <div className="space-y-1">
        <div
          className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-3.5 py-2.5 rounded-xl border transition-all ${
            errors.product_name_ar
              ? 'border-rose-300 bg-rose-50/30'
              : 'border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12'
          }`}
        >
          <label
            htmlFor="product_name_ar"
            className="text-[12px] font-bold text-slate-500 sm:min-w-[165px] shrink-0"
          >
            اسم المنتج التجاري بالعربية <span className="text-rose-500">*</span>
          </label>
          <input
            id="product_name_ar"
            type="text"
            value={form.product_name_ar}
            onChange={(e) => onChange('product_name_ar', e.target.value)}
            placeholder="مثال: فحمات فرامل أمامية أصلية - تويوتا كامري 2018-2023"
            className="flex-1 bg-transparent text-[13px] font-bold text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
          />
        </div>
        {errors.product_name_ar && (
          <p className="text-[11.5px] font-bold text-rose-600 pr-1">
            {errors.product_name_ar}
          </p>
        )}
      </div>

      {/* اسم المنتج بالإنجليزية */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12 transition-all">
        <label
          htmlFor="product_name_en"
          className="text-[12px] font-bold text-slate-500 sm:min-w-[165px] shrink-0"
        >
          اسم المنتج بالإنجليزية
        </label>
        <input
          id="product_name_en"
          type="text"
          dir="ltr"
          value={form.product_name_en}
          onChange={(e) => onChange('product_name_en', e.target.value)}
          placeholder="Front Brake Pads - Toyota Camry 2018-2023"
          className="flex-1 bg-transparent text-[13px] font-semibold text-[#0F172A] placeholder:text-slate-400 text-right sm:text-left focus:outline-none"
        />
      </div>

      {/* العلامة التجارية + رمز التخزين SKU */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {/* العلامة التجارية */}
        <div className="relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12 transition-all">
          <label
            htmlFor="part_brand_id"
            className="text-[12px] font-bold text-slate-500 shrink-0"
          >
            العلامة التجارية
          </label>
          <select
            id="part_brand_id"
            value={form.part_brand_id}
            onChange={(e) => {
              const id = e.target.value ? Number(e.target.value) : '';
              onChange('part_brand_id', id);
              const found = PART_BRANDS.find((b) => b.id === id);
              if (found?.country_of_origin && !form.origin_country) {
                onChange('origin_country', found.country_of_origin);
              }
            }}
            className="flex-1 appearance-none bg-transparent text-[13px] font-bold text-[#0F172A] pl-6 focus:outline-none cursor-pointer"
          >
            <option value="">اختر العلامة...</option>
            {PART_BRANDS.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name_en} ({brand.name_ar})
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute left-3" />
        </div>

        {/* رمز التخزين SKU مع زر توليد تلقائي */}
        <div className="space-y-1">
          <div
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all ${
              errors.sku
                ? 'border-rose-300 bg-rose-50/30'
                : 'border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12'
            }`}
          >
            <label
              htmlFor="sku"
              className="text-[12px] font-bold text-slate-500 shrink-0"
            >
              رمز التخزين (SKU) <span className="text-rose-500">*</span>
            </label>
            <input
              id="sku"
              type="text"
              dir="ltr"
              value={form.sku}
              onChange={(e) => onChange('sku', e.target.value.toUpperCase())}
              placeholder="SKU-BRK-CAM18"
              className="flex-1 min-w-0 bg-transparent text-[13px] font-mono font-bold text-[#0F172A] text-left focus:outline-none"
            />
            <button
              type="button"
              onClick={onAutoGenerateSku}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F4F8F6] hover:bg-[#E6F5EE] border border-[#D8EAE1] text-[#0F6D56] text-[11px] font-bold shrink-0 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>توليد تلقائي</span>
            </button>
          </div>
          {errors.sku && (
            <p className="text-[11.5px] font-bold text-rose-600 pr-1">
              {errors.sku}
            </p>
          )}
        </div>
      </div>

      {/* بلد المنشأ + مدة الضمان */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12 transition-all">
          <label
            htmlFor="origin_country"
            className="text-[12px] font-bold text-slate-500 shrink-0"
          >
            بلد المنشأ
          </label>
          <input
            id="origin_country"
            type="text"
            value={form.origin_country}
            onChange={(e) => onChange('origin_country', e.target.value)}
            placeholder="اليابان (Japan)"
            className="flex-1 bg-transparent text-[13px] font-bold text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12 transition-all">
          <label
            htmlFor="warranty_days"
            className="text-[12px] font-bold text-slate-500 shrink-0"
          >
            مدة الضمان (بالأيام)
          </label>
          <div className="flex items-center gap-2">
            <input
              id="warranty_days"
              type="number"
              min={0}
              value={form.warranty_days}
              onChange={(e) =>
                onChange('warranty_days', Math.max(0, Number(e.target.value) || 0))
              }
              className="w-20 bg-transparent text-[13.5px] font-black text-[#0F172A] text-left focus:outline-none"
            />
            <span className="text-[12px] font-bold text-slate-500">يوم</span>
          </div>
        </div>
      </div>

      {/* حالة القطعة (Pill Selectors) */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
        <span className="text-[12.5px] font-bold text-slate-700 sm:min-w-[100px] shrink-0">
          حالة القطعة
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {CONDITION_OPTIONS.map((opt) => {
            const active = form.part_condition === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange('part_condition', opt.value)}
                className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#EBF7F2] border-[#0F6D56] text-[#0D6B54] shadow-[0_1px_4px_rgba(15,109,86,0.12)]'
                    : 'bg-white border-slate-200/90 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* درجة الجودة (Pill Selectors) */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <span className="text-[12.5px] font-bold text-slate-700 sm:min-w-[100px] shrink-0">
          درجة الجودة
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {QUALITY_OPTIONS.map((opt) => {
            const active = form.quality_grade === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange('quality_grade', opt.value)}
                className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#EBF7F2] border-[#0F6D56] text-[#0D6B54] shadow-[0_1px_4px_rgba(15,109,86,0.12)]'
                    : 'bg-white border-slate-200/90 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* الوصف التجاري */}
      <div className="pt-1 space-y-1.5">
        <label
          htmlFor="product_description"
          className="text-[12px] font-bold text-slate-500"
        >
          الوصف التجاري ومحتويات العبوة (اختياري)
        </label>
        <textarea
          id="product_description"
          rows={2}
          value={form.product_description}
          onChange={(e) => onChange('product_description', e.target.value)}
          placeholder="أضف وصفاً مختصراً لمواصفات القطعة أو محتويات الطقم ليظهر للعميل في صفحة المنتج..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-medium text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0F6D56] focus:ring-2 focus:ring-[#0F6D56]/12 resize-none"
        />
      </div>
    </section>
  );
};