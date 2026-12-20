'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  MessageCircle,
  ArrowRight,
  Lock,
  Loader2,
} from 'lucide-react';
import { useLogin } from '../../../features/auth/hooks/useLogin';

interface FieldErrors {
  phone?: string;
  password?: string;
  otp?: string;
}

export default function LoginPage() {
  const { formData, handleChange, executeLogin, loading, error, success } =
    useLogin();

  const [authMode, setAuthMode] = useState<'password' | 'otp'>('password');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  // حالات وضع الدخول السريع عبر واتساب OTP
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(6).fill(''));
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpInfo, setOtpInfo] = useState<string | null>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (otpCountdown <= 0) return;
    const timer = setInterval(() => {
      setOtpCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCountdown]);

  const clearFieldError = (field: keyof FieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handlePhoneInput = (rawValue: string) => {
    const cleanPhone = rawValue
      .replace(/\D/g, '')
      .replace(/^(00967|967|0)/, '')
      .slice(0, 9);
    handleChange('phone', cleanPhone);
    clearFieldError('phone');
  };

  const isValidYemenPhone = (phone: string): boolean => {
    return /^7[01378]\d{7}$/.test((phone || '').replace(/\D/g, ''));
  };

  // التحقق المحلي قبل إرسال نموذج تسجيل الدخول بكلمة المرور
  const handlePasswordSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors: FieldErrors = {};

    if (!isValidYemenPhone(formData.phone)) {
      errors.phone =
        'أدخل رقم جوال يمني صحيح مكون من 9 أرقام (يبدأ بـ 77، 78، 73، 71، 70)';
    }

    if (!formData.password || formData.password.length < 6) {
      errors.password = 'يرجى إدخال كلمة المرور الصحيحة (6 خانات على الأقل)';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    executeLogin(e);
  };

  // إرسال رمز التحقق عبر واتساب
  const handleSendWhatsappOtp = async () => {
    setOtpInfo(null);
    if (!isValidYemenPhone(formData.phone)) {
      setFieldErrors({
        phone: 'أدخل رقم جوالك المسجل أولاً لإرسال رمز واتساب إليه',
      });
      return;
    }

    setFieldErrors({});
    setOtpLoading(true);
    try {
      // في الإنتاج: يستدعي POST /api/v1/auth/otp/request
      await new Promise((resolve) => setTimeout(resolve, 600));
      setAuthMode('otp');
      setOtpSent(true);
      setOtpDigits(Array(6).fill(''));
      setOtpCountdown(60);
      setOtpInfo('تم إرسال رمز التحقق المكون من 6 أرقام إلى واتساب الخاص بك.');
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleOtpDigitChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    clearFieldError('otp');

    if (!clean) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split('');
      const next = Array(6)
        .fill('')
        .map((_, idx) => pasted[idx] ?? '');
      setOtpDigits(next);
      if (pasted.length === 6) otpRefs.current[5]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length < 6) {
      setFieldErrors({ otp: 'يرجى إدخال رمز التحقق المكون من 6 أرقام كاملاً' });
      return;
    }

    setOtpLoading(true);
    try {
      // في الإنتاج: يستدعي POST /api/v1/auth/otp/verify
      await new Promise((resolve) => setTimeout(resolve, 700));
      setFieldErrors({
        otp: 'رمز التحقق غير صحيح أو منتهي الصلاحية. تأكد من الرسالة وحاول مجدداً.',
      });
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#F4F4F5] via-white to-[#FEE2E2]/40 flex flex-col items-center justify-center p-4 sm:p-6"
      dir="rtl"
    >
      {/* شريط علوي للهوية والعودة للتصفح كزائر */}
      <div className="w-full max-w-[460px] flex items-center justify-between mb-4 px-1">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#18181B] border border-zinc-800 flex items-center justify-center shadow-xs">
            <div className="w-4 h-2 bg-[#DC2626] rounded-t-full" />
          </div>
          <span className="text-[20px] font-black text-[#18181B]">غِـيَـار</span>
        </Link>

        <Link
          href="/"
          className="text-[12px] font-bold text-zinc-700 hover:text-[#DC2626] bg-white border border-zinc-200 px-3.5 py-1.5 rounded-xl transition-colors"
        >
          العودة للمتجر
        </Link>
      </div>

      <div className="w-full max-w-[460px] bg-white rounded-[28px] shadow-[0_20px_50px_-20px_rgba(24,24,27,0.18)] p-7 sm:p-9 border border-zinc-200">
        {/* رأس البطاقة */}
        <div className="text-center mb-7">
          <h1 className="text-[23px] font-black text-[#18181B]">
            {authMode === 'password'
              ? 'تسجيل الدخول'
              : 'الدخول السريع عبر واتساب'}
          </h1>
          <p className="text-[13px] font-bold text-slate-500 mt-1.5">
            {authMode === 'password'
              ? 'سجّل دخولك برقم الجوال للوصول إلى حسابك في المتجر'
              : 'أدخل رمز التحقق المرسل إلى رقمك المسجل للمتابعة فوراً'}
          </p>
        </div>

        {/* التغذية الراجعة العامة من السيرفر */}
        {error && (
          <div
            role="alert"
            className="mb-5 bg-red-50 text-red-700 px-4 py-3.5 rounded-xl border border-red-200 text-[12px] font-bold flex items-start gap-2.5 animate-in fade-in duration-200"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed">{error}</div>
          </div>
        )}

        {success && !error && (
          <div
            role="status"
            className="mb-5 bg-emerald-50 text-emerald-700 px-4 py-3.5 rounded-xl border border-emerald-200 text-[12px] font-bold flex items-center gap-2.5 animate-in fade-in duration-200"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>تم تسجيل الدخول بنجاح! جاري توجيهك...</span>
          </div>
        )}

        {otpInfo && authMode === 'otp' && (
          <div
            role="status"
            className="mb-5 bg-blue-50 text-[#0057FF] px-4 py-3 rounded-xl border border-blue-200 text-[12px] font-bold"
          >
            {otpInfo}
          </div>
        )}

        {/* ==================== المسار 1: الدخول بكلمة المرور ==================== */}
        {authMode === 'password' ? (
          <form
            className="space-y-5"
            onSubmit={handlePasswordSubmit}
            noValidate
          >
            {/* رقم الجوال */}
            <div>
              <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
                رقم الجوال <span className="text-red-500">*</span>
              </label>
              <div
                dir="ltr"
                className={`flex bg-[#F8FAFC] border rounded-xl focus-within:bg-white transition-all overflow-hidden h-[54px] ${
                  fieldErrors.phone
                    ? 'border-red-400 focus-within:border-red-500'
                    : 'border-zinc-200 focus-within:border-[#DC2626]'
                }`}
              >
                <div className="flex items-center gap-2 justify-center px-4 bg-slate-100 border-r border-slate-200 text-[#0F172A] font-black text-[14px] select-none shrink-0">
                  <div className="flex flex-col w-5 h-3.5 rounded-sm overflow-hidden border border-slate-300">
                    <div className="bg-red-600 flex-1" />
                    <div className="bg-white flex-1" />
                    <div className="bg-black flex-1" />
                  </div>
                  <span>+967</span>
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="770 123 456"
                  aria-invalid={Boolean(fieldErrors.phone)}
                  className="w-full h-full px-4 bg-transparent outline-none text-left font-black tracking-wider text-[16px] text-[#0F172A] disabled:opacity-50"
                  value={formData.phone || ''}
                  onChange={(e) => handlePhoneInput(e.target.value)}
                  disabled={loading || success}
                />
              </div>
              {fieldErrors.phone && (
                <p
                  role="alert"
                  className="mt-1.5 text-[11px] font-bold text-red-600"
                >
                  {fieldErrors.phone}
                </p>
              )}
            </div>

            {/* كلمة المرور مع زر الإظهار */}
            <div>
              <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2">
                كلمة المرور <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={Boolean(fieldErrors.password)}
                  className={`w-full h-[54px] pr-4 pl-12 rounded-xl border bg-[#F8FAFC] focus:bg-white outline-none text-left font-black text-[15px] text-[#0F172A] transition-all disabled:opacity-50 ${
                    fieldErrors.password
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-zinc-200 focus:border-[#DC2626]'
                  }`}
                  dir="ltr"
                  value={formData.password || ''}
                  onChange={(e) => {
                    handleChange('password', e.target.value);
                    clearFieldError('password');
                  }}
                  disabled={loading || success}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'
                  }
                  className="absolute left-3.5 top-4 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p
                  role="alert"
                  className="mt-1.5 text-[11px] font-bold text-red-600"
                >
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* تذكرني + نسيت كلمة المرور */}
            <div className="flex items-center justify-between pt-1">
              <label
                htmlFor="remember"
                className="flex items-center gap-2.5 text-[12px] font-bold text-slate-600 cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={loading || success}
                  className="w-4 h-4 rounded border-slate-300 text-[#0057FF] focus:ring-[#0057FF] cursor-pointer"
                />
                <span>تذكر بيانات الدخول</span>
              </label>

              <Link
                href="/forgot-password"
                className="text-[12px] font-extrabold text-[#DC2626] hover:underline"
              >
                نسيت كلمة المرور؟
              </Link>
            </div>

            {/* زر تسجيل الدخول الأساسي */}
            <button
              type="submit"
              disabled={loading || success}
              className="w-full h-[54px] mt-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] disabled:bg-zinc-300 disabled:cursor-not-allowed text-white font-black text-[15px] transition-colors shadow-md shadow-red-600/20 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>جاري التحقق...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>تسجيل الدخول</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* ==================== المسار 2: الدخول السريع عبر OTP ==================== */
          <form
            className="space-y-5"
            onSubmit={handleVerifyOtpSubmit}
            noValidate
          >
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between">
              <div>
                <span className="block text-[11px] font-bold text-slate-500">
                  الرقم المستهدف للتحقق
                </span>
                <span
                  dir="ltr"
                  className="text-[14px] font-black text-[#0F172A]"
                >
                  +967 {formData.phone}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('password');
                  setOtpSent(false);
                  setOtpInfo(null);
                  setFieldErrors({});
                }}
                className="text-[12px] font-extrabold text-[#0057FF] hover:underline cursor-pointer"
              >
                تغيير الرقم
              </button>
            </div>

            {otpSent && (
              <div>
                <label className="block text-[12px] font-extrabold text-[#0F172A] mb-2.5 text-center">
                  أدخل الرمز المكون من 6 أرقام
                </label>
                <div dir="ltr" className="flex justify-center gap-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      disabled={otpLoading}
                      onChange={(e) =>
                        handleOtpDigitChange(idx, e.target.value)
                      }
                      onKeyDown={(e) => {
                        if (
                          e.key === 'Backspace' &&
                          !otpDigits[idx] &&
                          idx > 0
                        ) {
                          otpRefs.current[idx - 1]?.focus();
                        }
                      }}
                      className={`w-11 h-12 rounded-xl border text-center text-[18px] font-black outline-none transition-colors ${
                        fieldErrors.otp
                          ? 'border-red-400 bg-red-50/40'
                          : 'border-slate-200 bg-[#F8FAFC] focus:border-[#0057FF] focus:bg-white'
                      }`}
                    />
                  ))}
                </div>
                {fieldErrors.otp && (
                  <p
                    role="alert"
                    className="mt-2 text-center text-[11px] font-bold text-red-600"
                  >
                    {fieldErrors.otp}
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={otpLoading}
              className="w-full h-[54px] rounded-xl bg-[#0057FF] hover:bg-blue-700 disabled:bg-slate-300 text-white font-black text-[15px] transition-colors shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              {otpLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>جاري التحقق من الرمز...</span>
                </>
              ) : (
                'تأكيد الرمز والدخول'
              )}
            </button>

            <div className="flex items-center justify-between text-[12px] font-bold pt-1">
              {otpCountdown > 0 ? (
                <span className="text-slate-500">
                  إعادة إرسال الرمز خلال{' '}
                  <strong className="text-[#0057FF]">{otpCountdown}ث</strong>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleSendWhatsappOtp}
                  className="text-[#0057FF] hover:underline cursor-pointer"
                >
                  إعادة إرسال الرمز عبر واتساب
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setAuthMode('password');
                  setFieldErrors({});
                }}
                className="flex items-center gap-1 text-slate-600 hover:text-[#0F172A] cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>الدخول بكلمة المرور</span>
              </button>
            </div>
          </form>
        )}

        {/* زر التبديل للدخول السريع عبر واتساب */}
        {authMode === 'password' && (
          <div className="mt-5">
            <div className="relative flex items-center justify-center my-4">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-[11px] font-bold text-slate-400">
                أو
              </span>
              <div className="border-t border-slate-200 w-full" />
            </div>

            <button
              type="button"
              disabled={loading || success || otpLoading}
              onClick={handleSendWhatsappOtp}
              className="w-full h-12 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed font-extrabold text-[13px] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>الدخول السريع عبر رمز واتساب (OTP)</span>
            </button>
          </div>
        )}

        {/* رابط إنشاء حساب جديد */}
        <div className="text-center mt-7 pt-5 border-t border-slate-100">
          <p className="text-[13px] font-bold text-zinc-500">
            ليس لديك حساب؟{' '}
            <Link
              href="/register"
              className="text-[#DC2626] font-black hover:underline"
            >
              إنشاء حساب جديد
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}