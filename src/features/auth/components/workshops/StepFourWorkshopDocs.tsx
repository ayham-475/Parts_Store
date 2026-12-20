'use client';

import React from 'react';
import {
  FileText,
  Hash,
  Calendar,
  UploadCloud,
  CheckCircle2,
  ShieldCheck,
  Building,
  Receipt,
  Trash2,
  ArrowRight,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useRegisterWorkshop } from '../../hooks/useRegisterWorkshop';
import { WORKSHOP_SPECIALTIES, YEMEN_CITIES } from '../../types/workshop';

interface StepFourWorkshopDocsProps {
  onComplete: () => void;
  onPrev: () => void;
}

export function StepFourWorkshopDocs({
  onComplete,
  onPrev,
}: StepFourWorkshopDocsProps) {
  const {
    formData,
    fieldErrors,
    loading,
    serverError,
    updateField,
    submitWorkshop,
  } = useRegisterWorkshop();

  // حساب الأيام المتبقية لصلاحية السجل التجاري
  const getExpiryBadge = () => {
    if (!formData.cr_expiry_date) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(formData.cr_expiry_date);
    const diffDays = Math.ceil(
      (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays <= 0) {
      return (
        <span className="text-[11px] font-black text-red-700 bg-red-100 px-2.5 py-0.5 rounded-full">
          منتهي الصلاحية
        </span>
      );
    }
    if (diffDays <= 30) {
      return (
        <span className="text-[11px] font-black text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
          ينتهي خلال {diffDays} يوماً
        </span>
      );
    }
    return (
      <span className="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
        ساري المفعول ({diffDays} يوماً)
      </span>
    );
  };

  const cleanTaxDigits = (formData.tax_number || '').replace(/\D/g, '');
  const isTaxFormatValid =
    cleanTaxDigits.length >= 7 && cleanTaxDigits.length <= 15;

  const cityLabel =
    YEMEN_CITIES.find((c) => c.id === formData.city_id)?.name || '';

  const selectedSpecialtyNames = formData.workshop_specialties
    .map((id) => WORKSHOP_SPECIALTIES.find((s) => s.id === id)?.title)
    .filter(Boolean);

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isSubmitted = await submitWorkshop();
    if (isSubmitted) {
      onComplete();
    }
  };

  return (
    <form onSubmit={handleFinalSubmit} noValidate className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-[20px] font-black text-[#0F172A]">
          4. التوثيق القانوني (السجل التجاري والرقم الضريبي)
        </h2>
        <p className="text-[13px] font-bold text-slate-500 mt-1">
          يمنح التوثيق الرسمي ورشتك صفة مشتري قطاع أعمال (B2B) لاستقبال فواتير ضريبية معتمدة وأسعار الورش[cite: 2].
        </p>
      </div>

      {/* تنبيه أخطاء الخادم إن وجدت */}
      {serverError && (
        <div
          role="alert"
          className="bg-red-50 text-red-700 px-4 py-3.5 rounded-xl border border-red-200 text-[13px] font-bold flex items-start gap-2.5 animate-in fade-in duration-200"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>{serverError}</div>
        </div>
      )}

      {/* ================= البطاقة 1: السجل التجاري ================= */}
      <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC]/70 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0057FF] border border-blue-200 flex items-center justify-center">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[15px] font-black text-[#0F172A]">
                بيانات السجل التجاري للمنشأة
              </h3>
              <span className="text-[11px] font-bold text-slate-500">
                مطلوب لإثبات صفة الورشة واعتماد الحساب[cite: 2]
              </span>
            </div>
          </div>
          {getExpiryBadge()}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* رقم السجل التجاري */}
          <div>
            <label className="block text-[12px] font-extrabold text-[#0F172A] mb-1.5">
              رقم السجل التجاري <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Hash className="w-4 h-4 text-slate-400 absolute right-3.5 top-4" />
              <input
                type="text"
                dir="ltr"
                placeholder="CR-2026-88412"
                disabled={loading}
                value={formData.commercial_register}
                onChange={(e) =>
                  updateField('commercial_register', e.target.value.trim())
                }
                className={`w-full h-12 pr-10 pl-4 rounded-xl border bg-white outline-none text-left font-black tracking-wide text-[14px] text-[#0F172A] disabled:opacity-60 ${
                  fieldErrors.commercial_register
                    ? 'border-red-400'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
              />
            </div>
            {fieldErrors.commercial_register && (
              <p
                role="alert"
                className="mt-1 text-[11px] font-bold text-red-600"
              >
                {fieldErrors.commercial_register}
              </p>
            )}
          </div>

          {/* تاريخ انتهاء السجل */}
          <div>
            <label className="block text-[12px] font-extrabold text-[#0F172A] mb-1.5">
              تاريخ انتهاء السجل <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute right-3.5 top-4 pointer-events-none" />
              <input
                type="date"
                dir="ltr"
                disabled={loading}
                value={formData.cr_expiry_date}
                onChange={(e) => updateField('cr_expiry_date', e.target.value)}
                className={`w-full h-12 pr-10 pl-4 rounded-xl border bg-white outline-none text-left font-bold text-[14px] text-[#0F172A] disabled:opacity-60 ${
                  fieldErrors.cr_expiry_date
                    ? 'border-red-400'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
              />
            </div>
            {fieldErrors.cr_expiry_date && (
              <p
                role="alert"
                className="mt-1 text-[11px] font-bold text-red-600"
              >
                {fieldErrors.cr_expiry_date}
              </p>
            )}
          </div>
        </div>

        {/* منطقة رفع صورة السجل التجاري */}
        <div>
          <label className="block text-[12px] font-extrabold text-[#0F172A] mb-1.5">
            صورة السجل التجاري (PDF أو صورة واضحة){' '}
            <span className="text-red-500">*</span>
          </label>

          {!formData.cr_document_name ? (
            <label
              className={`flex flex-col items-center justify-center p-5 rounded-xl border-2 border-dashed bg-white hover:bg-blue-50/30 transition-colors cursor-pointer ${
                fieldErrors.cr_document
                  ? 'border-red-400'
                  : 'border-slate-300 hover:border-[#0057FF]'
              }`}
            >
              <UploadCloud className="w-7 h-7 text-[#0057FF] mb-1.5" />
              <span className="text-[13px] font-black text-[#0F172A]">
                اضغط لرفع نسخة السجل التجاري
              </span>
              <span className="text-[11px] font-bold text-slate-400 mt-0.5">
                يدعم PDF, JPG, PNG (الحد الأقصى 5 ميجابايت)
              </span>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                disabled={loading}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    updateField('cr_document_name', file.name);
                  }
                }}
              />
            </label>
          ) : (
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="min-w-0">
                  <span className="block text-[13px] font-black text-emerald-900 truncate">
                    {formData.cr_document_name}
                  </span>
                  <span className="block text-[11px] font-bold text-emerald-700">
                    تم إرفاق الوثيقة بنجاح
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => updateField('cr_document_name', '')}
                className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
                title="حذف الملف"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}

          {fieldErrors.cr_document && (
            <p
              role="alert"
              className="mt-1 text-[11px] font-bold text-red-600"
            >
              {fieldErrors.cr_document}
            </p>
          )}
        </div>
      </div>

      {/* ================= البطاقة 2: الرقم الضريبي ================= */}
      <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC]/70 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[15px] font-black text-[#0F172A]">
                البطاقة الضريبية والفوترة الإلكترونية
              </h3>
              <span className="text-[11px] font-bold text-slate-500">
                تُدرج في الفواتير الضريبية الرسمية لمشتريات الورشة[cite: 2]
              </span>
            </div>
          </div>

          {isTaxFormatValid && (
            <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3" />
              صيغة صحيحة
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-extrabold text-[#0F172A] mb-1.5">
              الرقم الضريبي للورشة (7 إلى 15 رقماً){' '}
              <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute right-3.5 top-4" />
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                placeholder="104589632"
                disabled={loading}
                value={formData.tax_number}
                onChange={(e) =>
                  updateField(
                    'tax_number',
                    e.target.value.replace(/\D/g, '').slice(0, 15)
                  )
                }
                className={`w-full h-12 pr-10 pl-4 rounded-xl border bg-white outline-none text-left font-black tracking-[0.15em] text-[15px] text-[#0F172A] disabled:opacity-60 ${
                  fieldErrors.tax_number
                    ? 'border-red-400'
                    : isTaxFormatValid
                    ? 'border-emerald-400'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
              />
            </div>
            {fieldErrors.tax_number && (
              <p
                role="alert"
                className="mt-1 text-[11px] font-bold text-red-600"
              >
                {fieldErrors.tax_number}
              </p>
            )}
          </div>

          {/* شهادة التسجيل الضريبي (اختياري لتسريع الاعتماد) */}
          <div>
            <label className="block text-[12px] font-extrabold text-[#0F172A] mb-1.5">
              شهادة البطاقة الضريبية (اختياري)
            </label>
            {!formData.tax_document_name ? (
              <label className="h-12 px-4 rounded-xl border border-dashed border-slate-300 hover:border-[#0057FF] bg-white flex items-center justify-center gap-2 text-[12px] font-extrabold text-slate-600 hover:text-[#0057FF] cursor-pointer transition-colors">
                <UploadCloud className="w-4 h-4" />
                <span>إرفاق البطاقة الضريبية</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  disabled={loading}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) updateField('tax_document_name', file.name);
                  }}
                />
              </label>
            ) : (
              <div className="h-12 px-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <span className="text-[12px] font-black text-emerald-900 truncate">
                  {formData.tax_document_name}
                </span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => updateField('tax_document_name', '')}
                  className="text-red-600 hover:bg-red-100 p-1 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ملخص المراجعة النهائية */}
      <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-4 space-y-2.5 text-[13px]">
        <div className="flex items-center gap-2 text-[#0057FF] font-black mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>مراجعة ملخص ملف الورشة قبل الاعتماد</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-500 font-bold shrink-0">
            الاسم التجاري:
          </span>
          <span className="text-[#0F172A] font-black text-left">
            {formData.workshop_name}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-500 font-bold shrink-0">
            التخصصات الفنية ({selectedSpecialtyNames.length}):
          </span>
          <span className="text-[#0F172A] font-extrabold text-left">
            {selectedSpecialtyNames.join('، ')}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-500 font-bold shrink-0">
            الموقع المعتمد:
          </span>
          <span className="text-[#0F172A] font-bold text-left">
            {cityLabel} ({formData.latitude}, {formData.longitude})
          </span>
        </div>
      </div>

      {/* إقرار صحة الوثائق */}
      <div>
        <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-white cursor-pointer">
          <input
            type="checkbox"
            disabled={loading}
            checked={formData.terms_confirmed}
            onChange={(e) => updateField('terms_confirmed', e.target.checked)}
            className="w-5 h-5 mt-0.5 rounded border-slate-300 text-[#0057FF] focus:ring-[#0057FF] cursor-pointer"
          />
          <span className="text-[12px] font-bold text-slate-600 leading-relaxed">
            أقرّ بصفتي ممثل المنشأة بصحة رقم السجل التجاري والرقم الضريبي والوثائق المرفقة، وأوافق على سياسة اعتماد الورش في منصة «غيار».
          </span>
        </label>
        {fieldErrors.terms_confirmed && (
          <p
            role="alert"
            className="mt-1.5 text-[11px] font-bold text-red-600"
          >
            {fieldErrors.terms_confirmed}
          </p>
        )}
      </div>

      {/* شريط أزرار التنقل والإرسال النهائي */}
      <div className="flex items-center justify-between gap-3 pt-6 mt-2 border-t border-slate-100">
        <button
          type="button"
          disabled={loading}
          onClick={onPrev}
          className="h-12 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-[#0F172A] font-extrabold text-[14px] flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>السابق</span>
        </button>

        <button
          type="submit"
          disabled={loading}
          className="h-12 px-7 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-black text-[14px] flex items-center gap-2 shadow-md shadow-emerald-600/20 active:scale-[0.99] transition-all cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>جاري إرسال ملف الورشة...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5" />
              <span>اعتماد وإرسال ملف الورشة</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}