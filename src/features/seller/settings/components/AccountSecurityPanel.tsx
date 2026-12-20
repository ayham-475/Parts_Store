'use client';

import React, { useMemo, useState } from 'react';
import {
  UserCog,
  KeyRound,
  ShieldCheck,
  Smartphone,
  Laptop,
  LogOut,
  Eye,
  EyeOff,
  Save,
  Loader2,
  AlertOctagon,
  Download,
} from 'lucide-react';
import { ActiveSessionDevice, SellerAccountEntity } from '../types';

interface Props {
  account: SellerAccountEntity;
  storeName: string;
  onUpdateAccount: (
    payload: Partial<
      Pick<
        SellerAccountEntity,
        'full_name' | 'email' | 'two_factor_enabled' | 'login_alerts_enabled'
      >
    >
  ) => Promise<void>;
  onChangePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<void>;
  onExportStoreData: () => void;
  onLogoutAllOtherSessions: () => Promise<void>;
}

const INITIAL_SESSIONS: ActiveSessionDevice[] = [
  {
    id: 'sess-current',
    device_name: 'Windows PC • المتصفح الحالي',
    browser: 'Chrome Desktop',
    location: 'صنعاء، اليمن',
    ip_address: '185.240.xx.xx',
    last_active: 'نشط الآن',
    is_current: true,
  },
  {
    id: 'sess-mobile',
    device_name: 'هاتف محمول (Android / iOS)',
    browser: 'Mobile Safari / Chrome',
    location: 'صنعاء، اليمن',
    ip_address: '185.240.xx.14',
    last_active: 'منذ ساعتين',
    is_current: false,
  },
];

export const AccountSecurityPanel = ({
  account,
  storeName,
  onUpdateAccount,
  onChangePassword,
  onExportStoreData,
  onLogoutAllOtherSessions,
}: Props) => {
  const [fullName, setFullName] = useState(account.full_name || '');
  const [email, setEmail] = useState(account.email || '');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean>(
    Boolean(account.two_factor_enabled)
  );
  const [loginAlertsEnabled, setLoginAlertsEnabled] = useState<boolean>(
    account.login_alerts_enabled !== false
  );
  const [savingAccount, setSavingAccount] = useState(false);

  // حقول تغيير كلمة المرور
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  // الجلسات النشطة
  const [sessions, setSessions] =
    useState<ActiveSessionDevice[]>(INITIAL_SESSIONS);

  // مقياس قوة كلمة المرور
  const passwordStrength = useMemo(() => {
    if (!newPassword) return { score: 0, label: '', color: 'bg-slate-200' };
    let score = 0;
    if (newPassword.length >= 8) score++;
    if (/[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword)) score++;
    if (/\d/.test(newPassword)) score++;
    if (/[^A-Za-z0-9]/.test(newPassword)) score++;

    if (score <= 1) return { score: 1, label: 'ضعيفة', color: 'bg-rose-500' };
    if (score === 2) return { score: 2, label: 'متوسطة', color: 'bg-amber-500' };
    if (score === 3) return { score: 3, label: 'جيدة', color: 'bg-blue-600' };
    return { score: 4, label: 'قوية جداً', color: 'bg-emerald-600' };
  }, [newPassword]);

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAccount(true);
    try {
      await onUpdateAccount({
        full_name: fullName.trim(),
        email: email.trim() || null,
        two_factor_enabled: twoFactorEnabled,
        login_alerts_enabled: loginAlertsEnabled,
      });
    } finally {
      setSavingAccount(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (newPassword.length < 8) {
      setPasswordError('كلمة المرور الجديدة يجب أن لا تقل عن 8 أحرف.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('كلمة المرور الجديدة وتأكيدها غير متطابقتين.');
      return;
    }

    setSavingPassword(true);
    try {
      await onChangePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      setPasswordError(
        err instanceof Error ? err.message : 'تعذر تحديث كلمة المرور.'
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleRevokeOthers = async () => {
    await onLogoutAllOtherSessions();
    setSessions((prev) => prev.filter((s) => s.is_current));
  };

  return (
    <div className="space-y-6">
      {/* 1. بيانات الحساب الشخصي للمستخدم */}
      <form
        onSubmit={handleSaveAccount}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <UserCog className="w-4 h-4 text-[#2563EB]" />
          <div>
            <h2 className="text-[15px] font-black text-[#0F172A]">
              بيانات حساب المستخدم الشخصي
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              بيانات تسجيل الدخول الشخصية (تختلف عن الاسم التجاري الظاهر في
              البروفايل).
            </p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                الاسم الشخصي الكامل
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold text-[#0F172A] focus:border-[#2563EB] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                رقم الجوال المسجل (معرّف الدخول)
              </label>
              <input
                type="text"
                dir="ltr"
                disabled
                value={account.phone}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-500 text-right cursor-not-allowed"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                البريد الإلكتروني لاستعادة الحساب والفواتير
              </label>
              <input
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@store.com"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold text-[#0F172A] text-right focus:border-[#2563EB] outline-none"
              />
            </div>
          </div>

          {/* المصادقة الثنائية وتنبيهات الدخول */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">
                    المصادقة الثنائية (2FA) عبر واتساب / SMS
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    طلب رمز تحقق مؤقت (OTP) عند تسجيل الدخول من جهاز جديد أو عند
                    طلب سحب مالي.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={twoFactorEnabled}
                onClick={() => setTwoFactorEnabled((p) => !p)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                  twoFactorEnabled ? 'bg-[#2563EB]' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    twoFactorEnabled ? '-translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#0F172A]">
                  تنبيهات تسجيل الدخول من جهاز غير معروف
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  إرسال إشعار فوري عند أي عملية دخول جديدة إلى لوحة التاجر.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={loginAlertsEnabled}
                onClick={() => setLoginAlertsEnabled((p) => !p)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                  loginAlertsEnabled ? 'bg-[#2563EB]' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    loginAlertsEnabled ? '-translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end">
          <button
            type="submit"
            disabled={savingAccount}
            className="h-10 px-5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {savingAccount ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>حفظ إعدادات الحساب والأمان</span>
          </button>
        </div>
      </form>

      {/* 2. تغيير كلمة المرور */}
      <form
        onSubmit={handlePasswordSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-4 h-4 text-[#2563EB]" />
            <div>
              <h2 className="text-[15px] font-black text-[#0F172A]">
                تغيير كلمة المرور
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                استخدم كلمة مرور قوية لا تقل عن 8 أحرف وتضم أرقاماً ورموزاً.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((p) => !p)}
            className="text-xs font-bold text-slate-500 hover:text-[#0F172A] inline-flex items-center gap-1 cursor-pointer"
          >
            {showPasswords ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
            <span>{showPasswords ? 'إخفاء' : 'إظهار'}</span>
          </button>
        </div>

        <div className="p-6 space-y-4">
          {passwordError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
              {passwordError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                كلمة المرور الحالية
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold text-[#0F172A] focus:border-[#2563EB] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                كلمة المرور الجديدة
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold text-[#0F172A] focus:border-[#2563EB] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                تأكيد كلمة المرور الجديدة
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold text-[#0F172A] focus:border-[#2563EB] outline-none"
              />
            </div>
          </div>

          {newPassword && (
            <div className="space-y-1.5 max-w-sm">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-slate-500">قوة كلمة المرور:</span>
                <span className="text-[#0F172A]">{passwordStrength.label}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`h-1.5 rounded-full transition-colors ${
                      step <= passwordStrength.score
                        ? passwordStrength.color
                        : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="h-10 px-5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {savingPassword ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <KeyRound className="w-4 h-4" />
            )}
            <span>تحديث كلمة المرور</span>
          </button>
        </div>
      </form>

      {/* 3. الجلسات النشطة والأجهزة المتصلة */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-black text-[#0F172A]">
              الأجهزة والجلسات النشطة
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              راقب الأجهزة المسجّل دخولها إلى لوحة التحكم وقم بإنهاء أي جلسة غير
              معروفة.
            </p>
          </div>

          {sessions.length > 1 && (
            <button
              type="button"
              onClick={handleRevokeOthers}
              className="h-9 px-3.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>إنهاء جميع الجلسات الأخرى</span>
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-100">
          {sessions.map((device) => (
            <div
              key={device.id}
              className="px-6 py-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  {device.is_current ? (
                    <Laptop className="w-5 h-5" />
                  ) : (
                    <Smartphone className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-[#0F172A]">
                      {device.device_name}
                    </p>
                    {device.is_current && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                        هذا الجهاز
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {device.browser} • {device.location} • {device.last_active}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. النسخ الاحتياطي ومنطقة الخطر */}
      <section className="bg-white rounded-2xl border border-rose-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 bg-rose-50/40 border-b border-rose-100 flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 text-rose-600" />
          <h2 className="text-sm font-black text-rose-900">
            النسخ الاحتياطي ومنطقة الإجراءات الحساسة
          </h2>
        </div>

        <div className="p-6 divide-y divide-slate-100 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                تصدير نسخة احتياطية من إعدادات المتجر
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                تنزيل ملف JSON يضم الإعدادات القانونية وساعات العمل وقائمة
                الموظفين لمتجر «{storeName}».
              </p>
            </div>
            <button
              type="button"
              onClick={onExportStoreData}
              className="h-9 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تصدير JSON</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};