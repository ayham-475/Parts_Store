'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  MessageCircle,
  ShieldCheck,
  ChevronDown,
  X,
  Check,
  AlertCircle,Search,Info,
} from 'lucide-react';
import { useRegisterstore } from '../hooks/useRegisterStore';

interface StepProps {
  onNext: () => void;
  onPrev: () => void;
}

interface StepTwoErrors {
  logo_url?: string;
  store_name?: string;
  slug?: string;
  whatsapp_number?: string;
  supported_brands?: string;
}

const AVAILABLE_BRANDS = [
  'تويوتا Toyota',
  'لكزس Lexus',
  'هيونداي Hyundai',
  'كيا Kia',
  'نيسان Nissan',
  'ميتسوبيشي Mitsubishi',
  'مرسيدس Mercedes',
  'فورد Ford',
  'بي إم دبليو BMW',
  'شيفروليه Chevrolet',
  'هوندا Honda',
  'مازدا Mazda',
];

const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_LOGO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const sanitizeSlug = (value: string): string => {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

export const StepTwoStoreInfo = ({ onNext, onPrev }: StepProps) => {
  const { formDatastore, handleChangestore } = useRegisterstore();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [brandSearch, setBrandSearch] = useState('');
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(
    formDatastore.logo_url || null
  );
  const [fieldErrors, setFieldErrors] = useState<StepTwoErrors>({});
  const [formBannerError, setFormBannerError] = useState<string | null>(null);
  const [whatsappNotice, setWhatsappNotice] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // إغلاق قائمة العلامات التجارية عند النقر خارجها
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // تحرير رابط المعاينة المؤقت من الذاكرة عند إغلاق المكون
  useEffect(() => {
    return () => {
      if (logoPreview && logoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  const selectedBrands: string[] = Array.isArray(formDatastore.supported_brands)
    ? formDatastore.supported_brands
    : [];

  const filteredBrands = AVAILABLE_BRANDS.filter((brand) =>
    brand.toLowerCase().includes(brandSearch.trim().toLowerCase())
  );

  const clearError = (field: keyof StepTwoErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formBannerError) setFormBannerError(null);
  };

  const toggleBrand = (brand: string) => {
    const exists = selectedBrands.includes(brand);
    const updatedBrands = exists
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand];
    handleChangestore('supported_brands', updatedBrands);
    if (updatedBrands.length > 0) clearError('supported_brands');
  };

  const removeBrand = (e: React.MouseEvent, brandToRemove: string) => {
    e.stopPropagation();
    const updatedBrands = selectedBrands.filter((b) => b !== brandToRemove);
    handleChangestore('supported_brands', updatedBrands);
  };

  // تحديث اسم المتجر مع التوليد التلقائي للـ slug فقط إن لم يعدّله التاجر يدوياً
  const handleStoreNameChange = (name: string) => {
    handleChangestore('store_name', name);
    clearError('store_name');
    if (!isSlugManuallyEdited) {
      handleChangestore('slug', sanitizeSlug(name));
      clearError('slug');
    }
  };

  const handleSlugChange = (rawSlug: string) => {
    setIsSlugManuallyEdited(true);
    const cleaned = rawSlug
      .toLowerCase()
      .replace(/[^\u0600-\u06FFa-z0-9-]/g, '')
      .replace(/-+/g, '-');
    handleChangestore('slug', cleaned);
    clearError('slug');
  };

  // رفع ومعاينة الشعار مع التحقق من الصيغة والحجم قبل الإرسال
  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        logo_url: 'صيغة الشعار غير مدعومة. المسموح فقط: PNG، JPG، أو WebP.',
      }));
      e.target.value = '';
      return;
    }

    if (file.size > MAX_LOGO_SIZE_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        logo_url: 'حجم صورة الشعار يتجاوز الحد الأقصى (2 ميجابايت).',
      }));
      e.target.value = '';
      return;
    }

    if (logoPreview && logoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(logoPreview);
    }

    const previewUrl = URL.createObjectURL(file);
    setLogoPreview(previewUrl);
    // في مرحلة التكامل مع الباك إند يُستبدل بالرابط العائد من خدمة رفع الملفات (Object Storage)
    handleChangestore('logo_url', `/uploads/stores/${file.name}`);
    clearError('logo_url');
  };

  const handleRemoveLogo = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (logoPreview && logoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(logoPreview);
    }
    setLogoPreview(null);
    handleChangestore('logo_url', '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // تنقية رقم الواتساب وإلغاء التوثيق تلقائياً عند تعديله
  const handleWhatsappChange = (rawValue: string) => {
    const clean = rawValue
      .replace(/\D/g, '')
      .replace(/^(00967|967|0)/, '')
      .slice(0, 9);

    handleChangestore('whatsapp_number', clean);
    clearError('whatsapp_number');
    setWhatsappNotice(null);

    if (formDatastore.is_whatsapp_verified) {
      handleChangestore('is_whatsapp_verified', false);
    }
  };

  // التحقق من صحة الرقم قبل السماح بتأكيده
  const handleVerifyWhatsapp = () => {
    const cleanPhone = (formDatastore.whatsapp_number || '').replace(/\D/g, '');
    if (!/^7[01378]\d{7}$/.test(cleanPhone)) {
      setFieldErrors((prev) => ({
        ...prev,
        whatsapp_number:
          'أدخل رقم واتساب يمني صحيح (9 أرقام تبدأ بـ 77، 78، 73، 71، 70) قبل التأكيد.',
      }));
      setWhatsappNotice(null);
      return;
    }

    // في الإنتاج (Django): هنا يُرسل طلب OTP للرقم ولا يُعتمد التوثيق إلا برد السيرفر
    clearError('whatsapp_number');
    handleChangestore('is_whatsapp_verified', true);
    setWhatsappNotice('تم التحقق من صيغة رقم الواتساب واعتماده مؤقتاً.');
  };

  const validateStep = (): boolean => {
    const errors: StepTwoErrors = {};

    const cleanName = (formDatastore.store_name || '').trim();
    if (cleanName.length < 3) {
      errors.store_name = 'يجب أن لا يقل اسم المتجر الرسمي عن 3 أحرف.';
    }

    const cleanSlug = sanitizeSlug(formDatastore.slug || '');
    if (cleanSlug.length < 3) {
      errors.slug = 'رابط المتجر يجب أن يحتوي على 3 أحرف أو أرقام على الأقل.';
    } else if (cleanSlug !== formDatastore.slug) {
      handleChangestore('slug', cleanSlug);
    }

    const cleanPhone = (formDatastore.whatsapp_number || '').replace(/\D/g, '');
    if (!/^7[01378]\d{7}$/.test(cleanPhone)) {
      errors.whatsapp_number =
        'أدخل رقم واتساب يمني صحيح مكون من 9 أرقام (مثال: 770123456).';
    }

    if (selectedBrands.length === 0) {
      errors.supported_brands =
        'يرجى اختيار علامة تجارية واحدة على الأقل لتصلك طلبات التسعير المطابقة لتخصصك.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormBannerError('يرجى تصحيح الحقول المحددة باللون الأحمر قبل الانتقال للخطوة التالية.');
      return false;
    }

    setFormBannerError(null);
    return true;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateStep()) return;
    onNext();
  };

  const returnPolicyValue =
    typeof formDatastore.return_policy_days === 'number'
      ? formDatastore.return_policy_days
      : 3;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center mb-6">
        <h1 className="text-[22px] font-black text-[#0F172A] mb-2">
          معلومات المتجر والتخصص
        </h1>
        <p className="text-[13px] font-bold text-slate-500">
          أدخل تفاصيل الكيان التجاري والعلامات التي تتخصص ببيعها
        </p>
      </div>

      {/* بانر التغذية الراجعة العام للخطوة */}
      {formBannerError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 flex items-start gap-2.5 animate-in fade-in duration-200"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-[12px] font-bold text-red-700 leading-relaxed">
            {formBannerError}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* الشعار واسم المنشأة */}
        <div>
          <div
            className={`flex gap-4 items-center bg-[#F8FAFC] p-3.5 rounded-xl border transition-colors ${
              fieldErrors.store_name || fieldErrors.logo_url
                ? 'border-red-300'
                : 'border-slate-200'
            }`}
          >
            <div className="relative shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="رفع شعار المتجر (بحد أقصى 2 ميجابايت)"
                className={`w-16 h-16 rounded-full border-2 flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden ${
                  logoPreview
                    ? 'border-green-500 bg-white'
                    : 'bg-white border-dashed border-blue-300 hover:border-blue-500'
                }`}
              >
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="شعار المتجر"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-blue-500 mb-1" />
                    <span className="text-[9px] font-black text-blue-600">
                      رفع الشعار
                    </span>
                  </>
                )}
              </button>
              {logoPreview && (
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  aria-label="إزالة الشعار"
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center shadow hover:bg-red-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="flex-1">
              <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
                اسم المتجر الرسمي (يظهر للعملاء){' '}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formDatastore.store_name || ''}
                onChange={(e) => handleStoreNameChange(e.target.value)}
                placeholder="مثال: المركز العالمي لقطع الغيار"
                aria-invalid={Boolean(fieldErrors.store_name)}
                className={`w-full h-[46px] px-4 bg-white border rounded-lg text-[14px] font-black text-[#0F172A] outline-none transition-colors ${
                  fieldErrors.store_name
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
              />
            </div>
          </div>
          {fieldErrors.store_name && (
            <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
              {fieldErrors.store_name}
            </p>
          )}
          {fieldErrors.logo_url && (
            <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
              {fieldErrors.logo_url}
            </p>
          )}
        </div>

        {/* رابط المتجر الديناميكي القابل للتخصيص */}
        <div>
          <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
            رابط متجرك المخصص <span className="text-red-500">*</span>
          </label>
          <div
            dir="ltr"
            className={`relative flex items-center bg-[#F8FAFC] border rounded-xl overflow-hidden h-[46px] transition-colors focus-within:bg-white ${
              fieldErrors.slug
                ? 'border-red-400 focus-within:border-red-500'
                : 'border-slate-200 focus-within:border-[#0057FF]'
            }`}
          >
            <div className="px-3 border-r border-slate-200 h-full flex items-center bg-slate-100 shrink-0 select-none">
              <span className="text-[12px] font-extrabold text-slate-500">
                ghyar.ye/stores/
              </span>
            </div>
            <input
              type="text"
              value={formDatastore.slug || ''}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder="your-store"
              aria-invalid={Boolean(fieldErrors.slug)}
              className="flex-1 bg-transparent px-3 text-[13px] font-bold text-[#0057FF] outline-none text-left"
            />
          </div>
          {fieldErrors.slug ? (
            <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
              {fieldErrors.slug}
            </p>
          ) : (
            <p className="mt-1.5 text-[11px] font-bold text-slate-400">
              يمكنك تعديل الرابط ليصبح مختصراً وسهل المشاركة مع عملائك.
            </p>
          )}
        </div>

        {/* واتساب خدمة العملاء وتوثيقه (بنفس اتجاه +967 الثابت للخطوة الأولى) */}
        <div>
          <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
            رقم واتساب المتجر لخدمة العملاء{' '}
            <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            <div
              dir="ltr"
              className={`flex-1 relative flex items-center bg-[#F8FAFC] border rounded-xl overflow-hidden h-[50px] transition-colors focus-within:bg-white ${
                fieldErrors.whatsapp_number
                  ? 'border-red-400 focus-within:border-red-500'
                  : 'border-slate-200 focus-within:border-[#0057FF]'
              }`}
            >
              <div className="px-3 border-r border-slate-200 bg-slate-100 h-full flex items-center gap-1.5 shrink-0 select-none">
                <MessageCircle className="w-4 h-4 text-green-600" />
                <span className="text-[13px] font-black text-[#0F172A]">+967</span>
              </div>
              <input
                type="tel"
                inputMode="numeric"
                value={formDatastore.whatsapp_number || ''}
                onChange={(e) => handleWhatsappChange(e.target.value)}
                placeholder="770 123 456"
                aria-invalid={Boolean(fieldErrors.whatsapp_number)}
                className="flex-1 bg-transparent px-3 text-[15px] font-black text-[#0F172A] outline-none text-left tracking-wider"
              />
            </div>

            <button
              type="button"
              onClick={handleVerifyWhatsapp}
              disabled={Boolean(formDatastore.is_whatsapp_verified)}
              className={`px-4 rounded-xl text-[12px] font-black transition-colors shrink-0 ${
                formDatastore.is_whatsapp_verified
                  ? 'bg-green-100 text-green-700 border border-green-200 cursor-default'
                  : 'bg-[#0F172A] text-white hover:bg-slate-800 cursor-pointer'
              }`}
            >
              {formDatastore.is_whatsapp_verified ? (
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> تم التوثيق
                </span>
              ) : (
                'تأكيد الرقم'
              )}
            </button>
          </div>

          {fieldErrors.whatsapp_number && (
            <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
              {fieldErrors.whatsapp_number}
            </p>
          )}
          {whatsappNotice && !fieldErrors.whatsapp_number && (
            <p className="mt-1.5 text-[11px] font-bold text-green-700">
              {whatsappNotice}
            </p>
          )}
        </div>

        <div className="h-px w-full bg-slate-200 my-6" />

        {/* القائمة المنسدلة للعلامات التجارية (supported_brands) */}
        <div ref={dropdownRef} className="relative">
          <div className="flex items-center justify-between mb-1">
            <label className="block text-[12px] font-extrabold text-[#0F172A]">
              العلامات التجارية التي يوفرها متجرك{' '}
              <span className="text-red-500">*</span>
            </label>
            {selectedBrands.length > 0 && (
              <span className="text-[11px] font-black text-[#0057FF]">
                تم اختيار {selectedBrands.length}
              </span>
            )}
          </div>
          <p className="text-[11px] font-bold text-slate-500 mb-3">
            توجيه طلبات التسعير (RFQ) يعتمد على هذه العلامات.
          </p>

          <div
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`min-h-[54px] w-full bg-[#F8FAFC] border ${
              fieldErrors.supported_brands
                ? 'border-red-400'
                : isDropdownOpen
                  ? 'border-[#0057FF] ring-2 ring-blue-500/20'
                  : 'border-slate-200'
            } rounded-xl p-2.5 flex items-center justify-between cursor-pointer transition-all`}
          >
            <div className="flex flex-wrap gap-2 flex-1">
              {selectedBrands.length > 0 ? (
                selectedBrands.map((brand: string) => (
                  <span
                    key={brand}
                    className="flex items-center gap-1.5 bg-blue-100 text-[#0057FF] px-2.5 py-1 rounded-md text-[11px] font-black"
                  >
                    {brand}
                    <button
                      type="button"
                      aria-label={`إزالة ${brand}`}
                      onClick={(e) => removeBrand(e, brand)}
                      className="hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))
              ) : (
                <span className="text-[13px] font-bold text-slate-400 px-2">
                  اختر العلامات التجارية...
                </span>
              )}
            </div>
            <ChevronDown
              className={`w-5 h-5 text-slate-400 transition-transform shrink-0 ${
                isDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </div>

          {fieldErrors.supported_brands && (
            <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
              {fieldErrors.supported_brands}
            </p>
          )}

          {isDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
              {/* حقل بحث سريع داخل القائمة */}
              <div className="p-2 border-b border-slate-100">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={brandSearch}
                    onChange={(e) => setBrandSearch(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    placeholder="ابحث عن علامة تجارية..."
                    className="w-full h-9 pr-9 pl-3 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-bold text-[#0F172A] outline-none focus:border-[#0057FF]"
                  />
                </div>
              </div>

              <div className="p-2 space-y-1 max-h-[200px] overflow-y-auto">
                {filteredBrands.length > 0 ? (
                  filteredBrands.map((brand) => {
                    const isSelected = selectedBrands.includes(brand);
                    return (
                      <div
                        key={brand}
                        onClick={() => toggleBrand(brand)}
                        className="flex items-center gap-3 p-2.5 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
                      >
                        <div
                          className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#0057FF] border-[#0057FF]'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                          )}
                        </div>
                        <span
                          className={`text-[13px] font-black ${
                            isSelected ? 'text-[#0057FF]' : 'text-[#0F172A]'
                          }`}
                        >
                          {brand}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center py-4 text-[12px] font-bold text-slate-400">
                    لا توجد علامة مطابقة لبحثك
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* سياسة الإرجاع (return_policy_days) */}
        <div>
          <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
            سياسة الإرجاع والاستبدال المعتمدة لديك{' '}
            <span className="text-red-500">*</span>
          </label>
          <select
            value={returnPolicyValue}
            onChange={(e) =>
              handleChangestore('return_policy_days', parseInt(e.target.value, 10))
            }
            className="w-full h-[50px] px-4 bg-[#F8FAFC] border border-slate-200 rounded-xl text-[14px] font-black text-[#0F172A] outline-none cursor-pointer focus:border-[#0057FF] transition-colors"
          >
            <option value={1}>استرجاع خلال 24 ساعة</option>
            <option value={3}>استرجاع خلال 3 أيام (مستحسن)</option>
            <option value={7}>استرجاع خلال 7 أيام</option>
            <option value={14}>استرجاع خلال 14 يوماً</option>
            <option value={0}>لا أقبل الاسترجاع (يقلل ثقة العملاء)</option>
          </select>

          {returnPolicyValue === 0 && (
            <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[11px] font-bold text-amber-800">
                تنبيه: يفضل المشترون والورش المتاجر التي تمنح 3 أيام على الأقل للاسترجاع؛ كما تبقى القطع غير المطابقة خاضعة لسياسة حماية المشتري في المنصة.
              </p>
            </div>
          )}
        </div>

        {/* أزرار التنقل */}
        <div className="flex gap-3 mt-8">
          <button
            type="submit"
            className="flex-[2] bg-[#0057FF] hover:bg-blue-700 text-white h-[54px] rounded-xl text-[15px] font-black transition-colors shadow-md shadow-blue-500/20 active:scale-[0.98] cursor-pointer"
          >
            التالي: التوصيل وساعات العمل
          </button>
          <button
            type="button"
            onClick={onPrev}
            className="flex-1 bg-[#F1F5F9] hover:bg-slate-200 text-[#0F172A] h-[54px] rounded-xl text-[15px] font-black transition-colors cursor-pointer"
          >
            السابق
          </button>
        </div>
      </form>
    </div>
  );
};