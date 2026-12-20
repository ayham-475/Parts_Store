'use client';

import React from 'react';
import { MapPin, ArrowLeft, ArrowRight } from 'lucide-react';
import { useRegisterWorkshop } from '../../hooks/useRegisterWorkshop';
import { YEMEN_CITIES } from '../../types/workshop';
import { InteractiveLocationPicker } from './InteractiveLocationPicker';

interface StepThreeWorkshopLocationProps {
  onNext: () => void;
  onPrev: () => void;
}

export function StepThreeWorkshopLocation({
  onNext,
  onPrev,
}: StepThreeWorkshopLocationProps) {
  const {
    formData,
    fieldErrors,
    updateField,
    confirmMapLocation,
    validateStep3,
  } = useRegisterWorkshop();

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep3()) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleContinue} noValidate className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-[20px] font-black text-[#0F172A]">
          3. الموقع الجغرافي ونطاق التوصيل السريع
        </h2>
        <p className="text-[13px] font-bold text-slate-500 mt-1">
          يُستخدم موقع الورشة لتوجيه طلباتك لأقرب الموردين وضمان وصول القطع إلى باب الورشة في نفس اليوم.
        </p>
      </div>

      {/* اختيار المدينة */}
      <div>
        <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
          المدينة <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.city_id}
          onChange={(e) => {
            const cityId = Number(e.target.value);
            const selectedCity = YEMEN_CITIES.find((c) => c.id === cityId);
            updateField('city_id', cityId);
            if (selectedCity && !formData.is_location_confirmed) {
              updateField('latitude', selectedCity.lat);
              updateField('longitude', selectedCity.lng);
            }
          }}
          className="w-full h-[54px] px-4 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] focus:ring-4 focus:ring-[#0057FF]/10 outline-none text-[14px] font-bold text-[#0F172A] transition-all"
        >
          {YEMEN_CITIES.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
        {fieldErrors.city_id && (
          <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
            {fieldErrors.city_id}
          </p>
        )}
      </div>

      {/* العنوان التفصيلي */}
      <div>
        <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
          العنوان التفصيلي للورشة وأقرب معلم{' '}
          <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <MapPin className="w-5 h-5 text-slate-400 absolute right-3.5 top-4" />
          <input
            type="text"
            placeholder="مثال: المنطقة الصناعية - شارع الثلاثين - جوار محطة الخير"
            value={formData.address_text}
            onChange={(e) => updateField('address_text', e.target.value)}
            className={`w-full h-[54px] pr-11 pl-4 rounded-xl border bg-[#F8FAFC] focus:bg-white focus:ring-4 focus:ring-[#0057FF]/10 outline-none text-[14px] font-bold text-[#0F172A] transition-all ${
              fieldErrors.address_text
                ? 'border-red-400'
                : 'border-slate-200 focus:border-[#0057FF]'
            }`}
          />
        </div>
        {fieldErrors.address_text && (
          <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
            {fieldErrors.address_text}
          </p>
        )}
      </div>

      {/* واجهة الخريطة التفاعلية لالتقاط وتحديد الموقع */}
      <InteractiveLocationPicker
        latitude={formData.latitude}
        longitude={formData.longitude}
        isConfirmed={formData.is_location_confirmed}
        onConfirmLocation={confirmMapLocation}
        error={fieldErrors.location}
      />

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
          <span>التالي: التحقق والوثائق</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}