'use client';

import React, { useState } from 'react';
import {
  User,
  Mail,
  Info,
  Store,
  Wrench,
  CarFront,
  ArrowLeft,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useRegister } from '../hooks/useRegister';

type AccountRole = 'customer' | 'seller' | 'workshop';

interface StepProps {
  onNext: (role: AccountRole) => void;
  onPrev: () => void;
  onRoleChange?: (role: AccountRole) => void;
  onComplete?: () => void;
}

interface FieldErrors {
  full_name?: string;
  email?: string;
  phone?: string;
  password?: string;
  password_confirmation?: string;
}

export const StepOneDetails = ({
  onNext,
  onRoleChange,
  onComplete,
}: StepProps) => {
  const { formData, handleChange, executeRegister, loading, error, success } =
    useRegister();

  const [accountType, setAccountType] = useState<AccountRole>(
    (formData.user_Role as AccountRole) || 'customer'
  );
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isBusiness = accountType === 'seller' || accountType === 'workshop';
  const buttonText = isBusiness ? 'التالي: بيانات المنشأة' : 'إنشاء حسابي الآن';
  const subtitleText = isBusiness
    ? 'أدخل بياناتك الشخصية كمالك أو مفوض للبدء في تأسيس حساب منشأتك'
    : 'أنشئ حسابك الآن للبدء في تسوق قطع الغيار لسيارتك';

  const selectAccountType = (role: AccountRole) => {
    setAccountType(role);
    handleChange('user_Role', role);
    onRoleChange?.(role);
    // مسح خطأ البريد الإلكتروني عند التحويل لعميل فرد لأنه اختياري
    if (role === 'customer' && fieldErrors.email) {
      setFieldErrors((prev) => ({ ...prev, email: undefined }));
    }
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // التحقق المحلي (Frontend Validation) لإعطاء تغذية راجعة فورية قبل مخاطبة السيرفر
  const validateForm = (): boolean => {
    const errors: FieldErrors = {};

    const cleanName = (formData.full_name || '').trim();
    if (cleanName.length < 3) {
      errors.full_name = isBusiness
        ? 'يرجى إدخال الاسم الرباعي للمالك أو المفوض بشكل صحيح'
        : 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل)';
    }

    const cleanEmail = (formData.email || '').trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (isBusiness && !cleanEmail) {
      errors.email = 'البريد الإلكتروني مطلوب لحسابات المتاجر والورش للفوترة الضريبية';
    } else if (cleanEmail && !emailRegex.test(cleanEmail)) {
      errors.email = 'صيغة البريد الإلكتروني غير صحيحة (مثال: name@domain.com)';
    }

    const cleanPhone = (formData.phone || '').replace(/\D/g, '');
    if (!/^7[01378]\d{7}$/.test(cleanPhone)) {
      errors.phone = 'أدخل رقم جوال يمني صحيح مكون من 9 أرقام (يبدأ بـ 77، 78، 73، 71، 70)';
    }

    const pwd = formData.password || '';
    if (pwd.length < 8) {
      errors.password = 'كلمة المرور يجب أن لا تقل عن 8 أحرف أو أرقام';
    }

    if (!formData.password_confirmation) {
      errors.password_confirmation = 'يرجى تأكيد كلمة المرور';
    } else if (pwd !== formData.password_confirmation) {
      errors.password_confirmation = 'كلمتا المرور غير متطابقتين';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) return;

    // التأكد من مزامنة الدور المختار قبل الإرسال
    handleChange('user_Role', accountType);

    const isRegistered = await executeRegister(e);

    // لا ينتقل للخطوة التالية أو النجاح إذا فشل التسجيل أو أرجع الخادم خطأ
    if (isRegistered === false) return;

    if (accountType === 'customer') {
      onComplete?.();
    } else {
      console.log("type : ",formData.user_type)
      // يشمل كلاً من المتجر (store) والورشة (workshop)
      onNext(accountType);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center mb-8">
        <h1 className="text-[22px] font-black text-[#0F172A] mb-2">
          إنشاء حساب جديد
        </h1>
        <p className="text-[13px] font-bold text-slate-500">{subtitleText}</p>
      </div>

      {/* التغذية الراجعة العامة من السيرفر (أخطاء الشبكة، تكرار الرقم، إلخ) */}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 animate-in fade-in duration-200"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="text-[12px] font-bold text-red-700 leading-relaxed">
            {error}
          </div>
        </div>
      )}

      {success && !error && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3 animate-in fade-in duration-200"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-[12px] font-bold text-emerald-700 leading-relaxed">
            {typeof success === 'string'
              ? success
              : 'تم تسجيل بيانات الحساب بنجاح!'}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* اختيار نوع الحساب */}
        <div>
          <label className="block text-[13px] font-extrabold text-[#0F172A] mb-3">
            ما هو نوع الحساب الذي ترغب بإنشائه؟{' '}
            <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => selectAccountType('customer')}
              className={`relative p-3 rounded-xl border-[2px] cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                accountType === 'customer'
                  ? 'border-[#0057FF] bg-blue-50/50 shadow-[0_0_0_4px_rgba(0,87,255,0.1)]'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <CarFront
                className={`w-6 h-6 ${
                  accountType === 'customer' ? 'text-[#0057FF]' : 'text-slate-400'
                }`}
              />
              <div className="text-center">
                <h3
                  className={`text-[12px] font-black ${
                    accountType === 'customer' ? 'text-[#0057FF]' : 'text-[#0F172A]'
                  }`}
                >
                  عميل / فرد
                </h3>
                <p
                  className={`text-[9px] font-bold mt-1 ${
                    accountType === 'customer'
                      ? 'text-[#0057FF]/70'
                      : 'text-slate-400'
                  }`}
                >
                  شراء قطع لسيارتي
                </p>
              </div>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => selectAccountType('store')}
              className={`relative p-3 rounded-xl border-[2px] cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                accountType === 'store'
                  ? 'border-[#0057FF] bg-blue-50/50 shadow-[0_0_0_4px_rgba(0,87,255,0.1)]'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <Store
                className={`w-6 h-6 ${
                  accountType === 'store' ? 'text-[#0057FF]' : 'text-slate-400'
                }`}
              />
              <div className="text-center">
                <h3
                  className={`text-[12px] font-black ${
                    accountType === 'store' ? 'text-[#0057FF]' : 'text-[#0F172A]'
                  }`}
                >
                  متجر / مورد
                </h3>
                <p
                  className={`text-[9px] font-bold mt-1 ${
                    accountType === 'store' ? 'text-[#0057FF]/70' : 'text-slate-400'
                  }`}
                >
                  بيع قطع الغيار
                </p>
              </div>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => selectAccountType('workshop')}
              className={`relative p-3 rounded-xl border-[2px] cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                accountType === 'workshop'
                  ? 'border-[#0057FF] bg-blue-50/50 shadow-[0_0_0_4px_rgba(0,87,255,0.1)]'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <Wrench
                className={`w-6 h-6 ${
                  accountType === 'workshop' ? 'text-[#0057FF]' : 'text-slate-400'
                }`}
              />
              <div className="text-center">
                <h3
                  className={`text-[12px] font-black ${
                    accountType === 'workshop' ? 'text-[#0057FF]' : 'text-[#0F172A]'
                  }`}
                >
                  مركز صيانة / ورشة
                </h3>
                <p
                  className={`text-[9px] font-bold mt-1 ${
                    accountType === 'workshop'
                      ? 'text-[#0057FF]/70'
                      : 'text-slate-400'
                  }`}
                >
                  مشتري جملة (B2B)
                </p>
              </div>
            </button>
          </div>
        </div>

        <div className="h-px w-full bg-slate-200 my-4" />

        <div className="space-y-5">
          {/* الاسم الكامل */}
          <div>
            <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
              {isBusiness ? 'الاسم الرباعي (للمالك أو المفوض)' : 'الاسم الكامل'}{' '}
              <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                name="fullName"
                disabled={loading}
                value={formData.full_name || ''}
                placeholder="أدخل اسمك الكامل..."
                aria-invalid={Boolean(fieldErrors.full_name)}
                onChange={(e) => {
                  handleChange('full_name', e.target.value);
                  clearFieldError('full_name');
                }}
                className={`w-full h-[54px] pr-4 pl-11 bg-[#F8FAFC] border rounded-xl text-[14px] font-black text-[#0F172A] outline-none transition-colors focus:bg-white ${
                  fieldErrors.full_name
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
              />
              <User
                className="pointer-events-none absolute left-4 top-4 w-5 h-5 text-slate-400"
                strokeWidth={2}
              />
            </div>
            {fieldErrors.full_name && (
              <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                {fieldErrors.full_name}
              </p>
            )}
          </div>

          {/* البريد الإلكتروني */}
          <div>
            <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
              البريد الإلكتروني{' '}
              {isBusiness ? (
                <>
                  <span className="text-slate-400 font-bold">
                    (مطلوب للفوترة الضريبية)
                  </span>{' '}
                  <span className="text-red-500">*</span>
                </>
              ) : (
                <span className="text-slate-400 font-bold">(اختياري)</span>
              )}
            </label>
            <div className="relative">
              <input
                type="email"
                name="email"
                disabled={loading}
                value={formData.email || ''}
                placeholder="example@ghyar.ye"
                aria-invalid={Boolean(fieldErrors.email)}
                onChange={(e) => {
                  handleChange('email', e.target.value);
                  clearFieldError('email');
                }}
                className={`w-full h-[54px] pr-4 pl-11 bg-[#F8FAFC] border rounded-xl text-[14px] font-black text-[#0F172A] outline-none text-left transition-colors focus:bg-white ${
                  fieldErrors.email
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
                dir="ltr"
              />
              <Mail
                className="pointer-events-none absolute left-4 top-4 w-5 h-5 text-slate-400"
                strokeWidth={2}
              />
            </div>
            {fieldErrors.email && (
              <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* رقم الجوال (اتجاه LTR ثابت: +967 دائماً يسار الرقم) */}
          <div>
            <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
              رقم الجوال (لتلقي رمز التحقق OTP){' '}
              <span className="text-red-500">*</span>
            </label>
            <div
              dir="ltr"
              className={`relative flex items-center bg-[#F8FAFC] border rounded-xl overflow-hidden h-[54px] transition-colors focus-within:bg-white ${
                fieldErrors.phone
                  ? 'border-red-400 focus-within:border-red-500'
                  : 'border-slate-200 focus-within:border-[#0057FF]'
              }`}
            >
              <div className="px-4 border-r border-slate-200 bg-slate-100 h-full flex items-center gap-2 shrink-0 select-none">
                <div className="w-5 h-3.5 bg-white border border-slate-300 rounded-sm relative overflow-hidden flex flex-col">
                  <div className="w-full h-1/3 bg-red-600" />
                  <div className="w-full h-1/3 bg-white" />
                  <div className="w-full h-1/3 bg-black" />
                </div>
                <span className="text-[14px] font-black text-[#0F172A]">+967</span>
              </div>
              <input
                type="tel"
                inputMode="numeric"
                name="phone"
                disabled={loading}
                placeholder="770 123 456"
                value={formData.phone || ''}
                aria-invalid={Boolean(fieldErrors.phone)}
                onChange={(e) => {
                  // تنظيف أي رموز أو بادئة ملصقة وقصره على 9 أرقام
                  const clean = e.target.value
                    .replace(/\D/g, '')
                    .replace(/^(00967|967|0)/, '')
                    .slice(0, 9);
                  handleChange('phone', clean);
                  clearFieldError('phone');
                }}
                className="flex-1 bg-transparent px-4 text-[15px] font-black text-[#0F172A] outline-none text-left tracking-wider"
              />
            </div>
            {fieldErrors.phone && (
              <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                {fieldErrors.phone}
              </p>
            )}
          </div>

          {/* كلمتا المرور */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2 text-right">
                كلمة المرور <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  disabled={loading}
                  placeholder="••••••••"
                  value={formData.password || ''}
                  aria-invalid={Boolean(fieldErrors.password)}
                  onChange={(e) => {
                    handleChange('password', e.target.value);
                    clearFieldError('password');
                  }}
                  className={`w-full h-[54px] pr-4 pl-11 bg-[#F8FAFC] border rounded-xl text-[14px] font-black text-[#0F172A] outline-none transition-colors focus:bg-white ${
                    fieldErrors.password
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-slate-200 focus:border-[#0057FF]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute left-3.5 top-4 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2 text-right">
                تأكيد كلمة المرور <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  disabled={loading}
                  placeholder="••••••••"
                  value={formData.password_confirmation || ''}
                  aria-invalid={Boolean(fieldErrors.password_confirmation)}
                  onChange={(e) => {
                    handleChange('password_confirmation', e.target.value);
                    clearFieldError('password_confirmation');
                  }}
                  className={`w-full h-[54px] pr-4 pl-11 bg-[#F8FAFC] border rounded-xl text-[14px] font-black text-[#0F172A] outline-none transition-colors focus:bg-white ${
                    fieldErrors.password_confirmation
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-slate-200 focus:border-[#0057FF]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? 'إخفاء تأكيد كلمة المرور' : 'إظهار تأكيد كلمة المرور'
                  }
                  className="absolute left-3.5 top-4 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {fieldErrors.password_confirmation && (
                <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                  {fieldErrors.password_confirmation}
                </p>
              )}
            </div>
          </div>

          {isBusiness && (
            <div className="bg-[#EFF6FF] border border-blue-100 rounded-xl p-4 flex items-start gap-3 mt-2 animate-in fade-in duration-300">
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                <Info className="w-4 h-4 text-[#0057FF]" />
              </div>
              <div>
                <p className="text-[12px] font-black text-[#0F172A] mb-0.5">
                  توثيق الحسابات التجارية (KYB Security)
                </p>
                <p className="text-[11px] font-bold text-[#0057FF]">
                  سيُطلب منك إرفاق الهوية الوطنية والوثائق الثبوتية في الخطوة الأخيرة
                  لتفعيل حسابك كـ ({accountType === 'store' ? 'مورد' : 'مشتري أعمال'}).
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-8">
          <button
            type="submit"
            disabled={loading}
            className="flex-[2] bg-[#0057FF] hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white h-[54px] rounded-xl text-[15px] font-black transition-colors shadow-md shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>جاري معالجة الطلب...</span>
              </>
            ) : (
              <>
                <span>{buttonText}</span>
                {!isBusiness ? (
                  <User className="w-5 h-5" />
                ) : (
                  <ArrowLeft className="w-5 h-5" />
                )}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};