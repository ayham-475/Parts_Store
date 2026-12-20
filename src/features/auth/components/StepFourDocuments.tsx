'use client';

import React, { useRef, useState } from 'react';
import {
  Check,
  UploadCloud,
  Landmark,
  FileText,
  Loader2,
  Wallet,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  X,
} from 'lucide-react';
import { useRegisterstore } from '../hooks/useRegisterStore';

interface StepProps {
  onComplete: () => void;
  onPrev: () => void;
}

interface UploadedDocState {
  file: File | null;
  name: string;
  sizeLabel: string;
  error?: string;
}

interface StepFourErrors {
  bank_iban?: string;
  tax_number?: string;
  cr_expiry_date?: string;
  id_doc?: string;
  cr_doc?: string;
  agreed?: string;
}

const PAYOUT_PROVIDERS = [
  'بنك الكريمي الإسلامي',
  'بنك التضامن الإسلامي',
  'كاك بنك (CAC Bank)',
  'محفظة جوالي (Jawali)',
  'محفظة ون كاش (OneCash)',
];

const MAX_DOC_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_DOC_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
];

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const getTodayIsoDate = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const StepFourDocuments = ({ onComplete, onPrev }: StepProps) => {
  const {
    formDatastore,
    handleChangestore,
    executeRegisterstore,
    loadingstore,
    errorstore,
    successstore,
  } = useRegisterstore();

  // حالة محلية لاختيار البنك/المحفظة لحين إضافته كعمود مستقل في قاعدة البيانات
  const [selectedBank, setSelectedBank] = useState(PAYOUT_PROVIDERS[0]);
  const [agreed, setAgreed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<StepFourErrors>({});
  const [formBannerError, setFormBannerError] = useState<string | null>(null);

  const [idDoc, setIdDoc] = useState<UploadedDocState>({
    file: null,
    name: '',
    sizeLabel: '',
  });
  const [crDoc, setCrDoc] = useState<UploadedDocState>({
    file: null,
    name: '',
    sizeLabel: '',
  });

  const idInputRef = useRef<HTMLInputElement>(null);
  const crInputRef = useRef<HTMLInputElement>(null);

  const todayIso = getTodayIsoDate();

  const clearError = (field: keyof StepFourErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formBannerError) setFormBannerError(null);
  };

  // التحقق الفوري من الملف المرفوع (الصيغة والحجم) مع تغذية راجعة واضحة
  const handleFileSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'id' | 'cr'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const setDoc = target === 'id' ? setIdDoc : setCrDoc;
    const errorKey: keyof StepFourErrors = target === 'id' ? 'id_doc' : 'cr_doc';

    if (!ALLOWED_DOC_TYPES.includes(file.type)) {
      setDoc({
        file: null,
        name: '',
        sizeLabel: '',
        error: 'صيغة الملف غير مدعومة. المسموح فقط: PDF، JPG، PNG، أو WebP.',
      });
      e.target.value = '';
      return;
    }

    if (file.size > MAX_DOC_SIZE_BYTES) {
      setDoc({
        file: null,
        name: '',
        sizeLabel: '',
        error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (5 ميجابايت).',
      });
      e.target.value = '';
      return;
    }

    setDoc({
      file,
      name: file.name,
      sizeLabel: formatFileSize(file.size),
      error: undefined,
    });
    clearError(errorKey);
  };

  const handleRemoveFile = (target: 'id' | 'cr') => {
    if (target === 'id') {
      setIdDoc({ file: null, name: '', sizeLabel: '' });
      if (idInputRef.current) idInputRef.current.value = '';
    } else {
      setCrDoc({ file: null, name: '', sizeLabel: '' });
      if (crInputRef.current) crInputRef.current.value = '';
    }
  };

  // تنبيه مبكر إذا كان السجل التجاري سينتهي خلال 30 يوماً
  const isCrExpiringSoon = (() => {
    const val = formDatastore.cr_expiry_date;
    if (!val || val <= todayIso) return false;
    const diffDays =
      (new Date(val).getTime() - new Date(todayIso).getTime()) /
      (1000 * 60 * 60 * 24);
    return diffDays > 0 && diffDays <= 30;
  })();

  const validateStep = (): boolean => {
    const errors: StepFourErrors = {};

    const cleanIban = (formDatastore.bank_iban || '').trim();
    if (cleanIban.length < 6) {
      errors.bank_iban =
        'أدخل رقم الحساب البنكي أو رقم المحفظة أو الآيبان بشكل صحيح (6 خانات على الأقل).';
    } else if (!/^[A-Za-z0-9\s-]+$/.test(cleanIban)) {
      errors.bank_iban =
        'يجب أن يحتوي رقم الحساب أو الآيبان على أرقام وحروف إنجليزية فقط.';
    }

    const cleanTax = (formDatastore.tax_number || '').trim();
    if (cleanTax.length < 5) {
      errors.tax_number =
        'يرجى إدخال الرقم الضريبي للمنشأة بشكل صحيح (5 أرقام على الأقل).';
    } else if (!/^[0-9-]+$/.test(cleanTax)) {
      errors.tax_number = 'الرقم الضريبي يجب أن يحتوي على أرقام فقط.';
    }

    const crDate = (formDatastore.cr_expiry_date || '').trim();
    if (!crDate) {
      errors.cr_expiry_date = 'يرجى تحديد تاريخ انتهاء السجل التجاري.';
    } else if (crDate <= todayIso) {
      errors.cr_expiry_date =
        'السجل التجاري منتهي الصلاحية؛ يرجى إدخال تاريخ سجل ساري المفعول.';
    }

    if (!idDoc.file) {
      errors.id_doc = 'إرفاق صورة الهوية الوطنية للمالك إلزامي للتوثيق.';
    }

    if (!crDoc.file) {
      errors.cr_doc =
        'إرفاق صورة السجل التجاري إلزامي لمطابقة تاريخ الانتهاء واعتماد المتجر.';
    }

    if (!agreed) {
      errors.agreed =
        'يجب الإقرار بصحة الوثائق والموافقة على اتفاقية البائعين قبل الإرسال.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormBannerError(
        'يرجى استكمال وتصحيح الحقول والوثائق المحددة باللون الأحمر قبل إرسال الطلب.'
      );
      return false;
    }

    setFormBannerError(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    
    e.preventDefault();
    if (loadingstore) return;

    if (!validateStep()) return;

    const isSuccess = await executeRegisterstore();
    if (isSuccess !== false) {
      onComplete();
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center mb-6">
        <h1 className="text-[22px] font-black text-[#0F172A] mb-2">
          الوثائق والحسابات البنكية
        </h1>
        <p className="text-[13px] font-bold text-slate-500">
          توثيق الكيان التجاري وإعداد حساب سحب الأرباح المعتمد
        </p>
      </div>

      {/* التغذية الراجعة من السيرفر أو التحقق المحلي */}
      {(errorstore || formBannerError) && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 animate-in fade-in duration-200"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-[12px] font-bold text-red-700 leading-relaxed">
            {errorstore || formBannerError}
          </p>
        </div>
      )}

      {successstore && !errorstore && (
        <div
          role="status"
          className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 animate-in fade-in duration-200"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <p className="text-[12px] font-bold text-emerald-700 leading-relaxed">
            {typeof successstore === 'string'
              ? successstore
              : 'تم إرسال وثائق المتجر بنجاح وجاري تحويلك...'}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* البيانات البنكية لتحويل الأرباح */}
        <div className="bg-[#F8FAFC] border border-blue-100 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Landmark className="w-5 h-5 text-[#0057FF]" />
            <h3 className="text-[13px] font-black text-[#0F172A]">
              بيانات الحساب البنكي لسحب الأرباح
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                اسم البنك / المحفظة <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Wallet className="pointer-events-none absolute right-3 top-3.5 w-4 h-4 text-slate-400" />
                <select
                  disabled={loadingstore}
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full h-[46px] pr-9 pl-9 bg-white border border-slate-200 rounded-lg text-[12px] font-black text-[#0F172A] outline-none appearance-none cursor-pointer focus:border-[#0057FF] transition-colors"
                >
                  {PAYOUT_PROVIDERS.map((provider) => (
                    <option key={provider} value={provider}>
                      {provider}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                رقم الحساب أو الآيبان <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                disabled={loadingstore}
                value={formDatastore.bank_iban || ''}
                onChange={(e) => {
                  handleChangestore('bank_iban', e.target.value.toUpperCase());
                  clearError('bank_iban');
                }}
                placeholder="أدخل رقم الحساب أو الآيبان..."
                aria-invalid={Boolean(fieldErrors.bank_iban)}
                className={`w-full h-[46px] px-4 bg-white border rounded-lg text-[14px] font-black text-[#0F172A] outline-none text-left tracking-wider transition-colors ${
                  fieldErrors.bank_iban
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
                dir="ltr"
              />
              {fieldErrors.bank_iban && (
                <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                  {fieldErrors.bank_iban}
                </p>
              )}
            </div>
          </div>

          <p className="text-[11px] font-bold text-[#0057FF] mt-3 flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 shrink-0" />
            سيُعتمد هذا الحساب افتراضياً عند تقديم طلبات سحب أرباحك المتاحة من المحفظة.
          </p>
        </div>

        {/* الرقم الضريبي وتاريخ انتهاء السجل التجاري */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
              الرقم الضريبي{' '}
              <span className="text-slate-400 font-bold">(للفوترة)</span>{' '}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              disabled={loadingstore}
              value={formDatastore.tax_number || ''}
              onChange={(e) => {
                handleChangestore(
                  'tax_number',
                  e.target.value.replace(/[^\d-]/g, '')
                );
                clearError('tax_number');
              }}
              placeholder="مثال: 300124567800003"
              aria-invalid={Boolean(fieldErrors.tax_number)}
              className={`w-full h-[46px] px-4 bg-[#F8FAFC] border focus:bg-white rounded-xl text-[14px] font-black text-[#0F172A] outline-none text-left tracking-wide transition-colors ${
                fieldErrors.tax_number
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-200 focus:border-[#0057FF]'
              }`}
              dir="ltr"
            />
            {fieldErrors.tax_number && (
              <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                {fieldErrors.tax_number}
              </p>
            )}
          </div>

          <div>
            <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
              تاريخ انتهاء السجل التجاري{' '}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              min={todayIso}
              disabled={loadingstore}
              value={formDatastore.cr_expiry_date || ''}
              onChange={(e) => {
                handleChangestore('cr_expiry_date', e.target.value);
                clearError('cr_expiry_date');
              }}
              aria-invalid={Boolean(fieldErrors.cr_expiry_date)}
              className={`w-full h-[46px] px-4 bg-[#F8FAFC] border focus:bg-white rounded-xl text-[13px] font-black text-[#0F172A] outline-none cursor-pointer transition-colors ${
                fieldErrors.cr_expiry_date
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-200 focus:border-[#0057FF]'
              }`}
            />
            {fieldErrors.cr_expiry_date && (
              <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                {fieldErrors.cr_expiry_date}
              </p>
            )}
            {isCrExpiringSoon && !fieldErrors.cr_expiry_date && (
              <p className="mt-1.5 text-[11px] font-bold text-amber-700 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                تنبيه: سينتهي السجل خلال أقل من 30 يوماً، وستحتاج لتجديده لتجنب توقف المتجر آلياً.
              </p>
            )}
          </div>
        </div>

        <div className="h-px w-full bg-slate-200 my-4" />

        {/* المرفقات والوثائق الثبوتية */}
        <div>
          <label className="block text-[12px] font-extrabold text-[#0F172A] mb-1">
            المرفقات والوثائق الثبوتية <span className="text-red-500">*</span>
          </label>
          <p className="text-[11px] font-bold text-slate-500 mb-3">
            الصيغ المقبولة: PDF، JPG، PNG، WebP — بحد أقصى 5 ميجابايت لكل ملف.
          </p>

          <div className="space-y-3">
            {/* 1. صورة الهوية الوطنية */}
            <div>
              <input
                ref={idInputRef}
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                disabled={loadingstore}
                onChange={(e) => handleFileSelect(e, 'id')}
                className="hidden"
              />
              <div
                className={`border-[2px] border-dashed rounded-xl p-4 flex items-center justify-between gap-3 transition-colors ${
                  fieldErrors.id_doc || idDoc.error
                    ? 'border-red-400 bg-red-50/40'
                    : idDoc.file
                      ? 'border-emerald-400 bg-emerald-50/30'
                      : 'border-[#0057FF] bg-blue-50/30'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      fieldErrors.id_doc || idDoc.error
                        ? 'bg-red-100'
                        : idDoc.file
                          ? 'bg-emerald-100'
                          : 'bg-blue-100'
                    }`}
                  >
                    {idDoc.file ? (
                      <Check
                        className="w-5 h-5 text-emerald-600"
                        strokeWidth={3}
                      />
                    ) : (
                      <UploadCloud
                        className={`w-5 h-5 ${
                          fieldErrors.id_doc || idDoc.error
                            ? 'text-red-600'
                            : 'text-[#0057FF]'
                        }`}
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[13px] font-black text-[#0F172A]">
                      صورة الهوية الوطنية للمالك (إلزامي)
                    </h4>
                    {idDoc.file ? (
                      <p className="text-[11px] font-bold text-emerald-700 mt-0.5 truncate">
                        {idDoc.name} ({idDoc.sizeLabel})
                      </p>
                    ) : (
                      <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                        لمطابقة اسم المالك مع البيانات البنكية
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {idDoc.file ? (
                    <>
                      <button
                        type="button"
                        disabled={loadingstore}
                        onClick={() => idInputRef.current?.click()}
                        className="px-3.5 py-2 bg-white border border-emerald-200 text-emerald-700 rounded-lg text-[11px] font-black hover:bg-emerald-50 transition-colors cursor-pointer"
                      >
                        تغيير
                      </button>
                      <button
                        type="button"
                        disabled={loadingstore}
                        aria-label="حذف صورة الهوية"
                        onClick={() => handleRemoveFile('id')}
                        className="p-2 bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={loadingstore}
                      onClick={() => idInputRef.current?.click()}
                      className="px-4 py-2 bg-[#0057FF] text-white rounded-lg text-[11px] font-black hover:bg-blue-700 transition-colors shadow-sm active:scale-95 cursor-pointer"
                    >
                      رفع الوثيقة
                    </button>
                  )}
                </div>
              </div>
              {(idDoc.error || fieldErrors.id_doc) && (
                <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                  {idDoc.error || fieldErrors.id_doc}
                </p>
              )}
            </div>

            {/* 2. صورة السجل التجاري (لمطابقة تاريخ الانتهاء وتفعيل التوثيق التجاري) */}
            <div>
              <input
                ref={crInputRef}
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                disabled={loadingstore}
                onChange={(e) => handleFileSelect(e, 'cr')}
                className="hidden"
              />
              <div
                className={`border-[2px] border-dashed rounded-xl p-4 flex items-center justify-between gap-3 transition-colors ${
                  fieldErrors.cr_doc || crDoc.error
                    ? 'border-red-400 bg-red-50/40'
                    : crDoc.file
                      ? 'border-emerald-400 bg-emerald-50/30'
                      : 'border-slate-300 bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      fieldErrors.cr_doc || crDoc.error
                        ? 'bg-red-100'
                        : crDoc.file
                          ? 'bg-emerald-100'
                          : 'bg-slate-200/70'
                    }`}
                  >
                    {crDoc.file ? (
                      <Check
                        className="w-5 h-5 text-emerald-600"
                        strokeWidth={3}
                      />
                    ) : (
                      <FileText
                        className={`w-5 h-5 ${
                          fieldErrors.cr_doc || crDoc.error
                            ? 'text-red-600'
                            : 'text-slate-600'
                        }`}
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[13px] font-black text-[#0F172A]">
                      صورة السجل التجاري الساري (إلزامي)
                    </h4>
                    {crDoc.file ? (
                      <p className="text-[11px] font-bold text-emerald-700 mt-0.5 truncate">
                        {crDoc.name} ({crDoc.sizeLabel})
                      </p>
                    ) : (
                      <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                        لمراجعة النشاط التجاري والتحقق من تاريخ الانتهاء
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {crDoc.file ? (
                    <>
                      <button
                        type="button"
                        disabled={loadingstore}
                        onClick={() => crInputRef.current?.click()}
                        className="px-3.5 py-2 bg-white border border-emerald-200 text-emerald-700 rounded-lg text-[11px] font-black hover:bg-emerald-50 transition-colors cursor-pointer"
                      >
                        تغيير
                      </button>
                      <button
                        type="button"
                        disabled={loadingstore}
                        aria-label="حذف صورة السجل التجاري"
                        onClick={() => handleRemoveFile('cr')}
                        className="p-2 bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={loadingstore}
                      onClick={() => crInputRef.current?.click()}
                      className="px-4 py-2 bg-[#0F172A] text-white rounded-lg text-[11px] font-black hover:bg-slate-800 transition-colors shadow-sm active:scale-95 cursor-pointer"
                    >
                      رفع السجل
                    </button>
                  )}
                </div>
              </div>
              {(crDoc.error || fieldErrors.cr_doc) && (
                <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                  {crDoc.error || fieldErrors.cr_doc}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* الإقرار والموافقة */}
        <div>
          <div
            className={`bg-[#F8FAFC] border rounded-xl p-4 flex items-start gap-3 transition-colors ${
              fieldErrors.agreed ? 'border-red-400 bg-red-50/40' : 'border-slate-200'
            }`}
          >
            <label className="relative flex items-center justify-center cursor-pointer shrink-0 mt-0.5">
              <input
                type="checkbox"
                disabled={loadingstore}
                checked={agreed}
                onChange={() => {
                  setAgreed((prev) => !prev);
                  clearError('agreed');
                }}
                className="peer sr-only"
              />
              <div
                className={`w-5 h-5 rounded border ${
                  agreed
                    ? 'bg-[#0057FF] border-[#0057FF] shadow-sm'
                    : fieldErrors.agreed
                      ? 'bg-white border-red-400'
                      : 'bg-white border-slate-300'
                } flex items-center justify-center transition-colors`}
              >
                {agreed && (
                  <Check className="w-3.5 h-3.5 text-white" strokeWidth={4} />
                )}
              </div>
            </label>
            <p className="text-[12px] font-bold text-[#0F172A] leading-relaxed">
              أقر بصحة الوثائق المرفقة، وبأن الحساب البنكي يعود لملكية المنشأة،
              وأوافق على{' '}
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0057FF] font-black hover:underline"
              >
                اتفاقية البائعين وشروط الاستخدام
              </a>
              .
            </p>
          </div>
          {fieldErrors.agreed && (
            <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
              {fieldErrors.agreed}
            </p>
          )}
        </div>

        {/* أزرار التنقل وإنهاء التسجيل */}
        <div className="flex gap-3 mt-8">
          <button
            type="submit"
            disabled={loadingstore}
            className="flex-[2] bg-[#0057FF] hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white h-[54px] rounded-xl text-[15px] font-black transition-colors shadow-md shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
          >
            {loadingstore ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> جاري إنشاء المتجر...
              </>
            ) : (
              <>
                إرسال الوثائق واعتماد الحساب{' '}
                <Check className="w-5 h-5" strokeWidth={3} />
              </>
            )}
          </button>
          <button
            type="button"
            disabled={loadingstore}
            onClick={onPrev}
            className="flex-1 bg-[#F1F5F9] hover:bg-slate-200 disabled:opacity-50 text-[#0F172A] h-[54px] rounded-xl text-[15px] font-black transition-colors cursor-pointer"
          >
            السابق
          </button>
        </div>
      </form>
    </div>
  );
};