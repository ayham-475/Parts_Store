'use client';

import React from 'react';
import { Wrench, Truck, Globe, ArrowLeft, ArrowRight } from 'lucide-react';
import { useRegisterWorkshop } from '../../hooks/useRegisterWorkshop';
import { SpecialtyMultiSelect } from './SpecialtyMultiSelect';

interface StepTwoWorkshopInfoProps {
  onNext: () => void;
  onPrev: () => void;
}

export function StepTwoWorkshopInfo({
  onNext,
  onPrev,
}: StepTwoWorkshopInfoProps) {
  const {
    formData,
    fieldErrors,
    updateField,
    toggleSpecialty,
    setAllSpecialties,
    validateStep2,
  } = useRegisterWorkshop();

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep2()) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleContinue} noValidate className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-[20px] font-black text-[#0F172A]">
          2. هوية الورشة والتخصصات الفنية
        </h2>
        <p className="text-[13px] font-bold text-slate-500 mt-1">
          حدد الاسم التجاري والتخصصات الفنية لورشتك لاستقبال طلبات التسعير وعروض الموردين المطابقة لنشاطك[cite: 2, 3].
        </p>
      </div>

      {/* الاسم التجاري للورشة */}
      <div>
        <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
          الاسم التجاري للورشة أو مركز الصيانة{' '}
          <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Wrench className="w-5 h-5 text-slate-400 absolute right-3.5 top-4" />
          <input
            type="text"
            placeholder="مثال: مركز الإتقان لصيانة وبرمجة السيارات الحديثة"
            value={formData.workshop_name}
            onChange={(e) => updateField('workshop_name', e.target.value)}
            className={`w-full h-[54px] pr-11 pl-4 rounded-xl border bg-[#F8FAFC] focus:bg-white focus:ring-4 focus:ring-[#0057FF]/10 outline-none text-[14px] font-bold text-[#0F172A] transition-all ${
              fieldErrors.workshop_name
                ? 'border-red-400'
                : 'border-slate-200 focus:border-[#0057FF]'
            }`}
          />
        </div>
        {fieldErrors.workshop_name && (
          <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
            {fieldErrors.workshop_name}
          </p>
        )}
      </div>

      {/* القائمة المنسدلة متعددة الاختيار للتخصص الفني */}
      <SpecialtyMultiSelect
        selectedIds={formData.workshop_specialties}
        onToggle={toggleSpecialty}
        onSetAll={setAllSpecialties}
        error={fieldErrors.workshop_specialties}
      />

      {/* خيارات تشغيلية للورشة */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <label className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] hover:bg-white cursor-pointer transition-all">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0057FF] border border-blue-100 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[13px] font-black text-[#0F172A]">
                خدمة الصيانة المتنقلة
              </span>
              <span className="text-[11px] font-bold text-slate-500">
                إرسال فني لموقع مركبة العميل[cite: 2]
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={formData.has_mobile_service}
            onChange={(e) =>
              updateField('has_mobile_service', e.target.checked)
            }
            className="w-5 h-5 rounded border-slate-300 text-[#0057FF] focus:ring-[#0057FF] cursor-pointer"
          />
        </label>

        <div className="p-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[13px] font-black text-[#0F172A]">
                لغة أرقام القطع
              </span>
              <span className="text-[11px] font-bold text-slate-500">
                في الكتالوج وطلبات التسعير[cite: 2]
              </span>
            </div>
          </div>
          <select
            value={formData.preferred_catalog_lang}
            onChange={(e) =>
              updateField(
                'preferred_catalog_lang',
                e.target.value as 'ar' | 'en'
              )
            }
            className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-extrabold text-[#0F172A] outline-none focus:border-[#0057FF]"
          >
            <option value="en">الإنجليزية (OEM)</option>
            <option value="ar">العربية</option>
          </select>
        </div>
      </div>

      {/* شريط أزرار التنقل المتواصل مع المعالج الموحد */}
      <div className="flex items-center justify-between gap-3 pt-6 mt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={onPrev}
          className="h-12 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] font-extrabold text-[14px] flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>السابق</span>
        </button>

        <button
          type="submit"
          className="h-12 px-7 rounded-xl bg-[#0057FF] hover:bg-blue-700 text-white font-black text-[14px] flex items-center gap-2 shadow-md shadow-blue-500/20 active:scale-[0.99] transition-all cursor-pointer"
        >
          <span>التالي: الموقع والعمل</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}