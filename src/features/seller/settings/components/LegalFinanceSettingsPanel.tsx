'use client';

import React, { useMemo, useState } from 'react';
import {
  FileCheck2,
  Landmark,
  BadgeCheck,
  AlertTriangle,
  Percent,
  Save,
  Loader2,
  Lock,
} from 'lucide-react';
import { LegalFinanceSettingsPayload, StoreSettingsEntity } from '../types';

interface Props {
  store: StoreSettingsEntity;
  canEditFinance: boolean;
  onSave: (payload: LegalFinanceSettingsPayload) => Promise<void>;
}

export const LegalFinanceSettingsPanel = ({
  store,
  canEditFinance,
  onSave,
}: Props) => {
  const [taxNumber, setTaxNumber] = useState(store.tax_number || '');
  const [crExpiryDate, setCrExpiryDate] = useState(
    store.cr_expiry_date ? store.cr_expiry_date.slice(0, 10) : ''
  );
  const [bankIban, setBankIban] = useState(store.bank_iban || '');
  const [bankName, setBankName] = useState(
    store.bank_name || 'بنك الكريمي للتمويل الأصغر الإسلامي'
  );
  const [accountHolderName, setAccountHolderName] = useState(
    store.account_holder_name || store.store_name || ''
  );
  const [isSaving, setIsSaving] = useState(false);

  // حساب حالة صلاحية السجل التجاري بالأيام
  const crStatus = useMemo(() => {
    if (!crExpiryDate) {
      return {
        tone: 'slate',
        label: 'غير محدد',
        detail: 'أدخل تاريخ انتهاء السجل التجاري لتفعيل التنبيهات المبكرة.',
      };
    }
    const diffDays = Math.ceil(
      (new Date(crExpiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays < 0) {
      return {
        tone: 'rose',
        label: 'منتهي الصلاحية',
        detail: `انتهى منذ ${Math.abs(diffDays)} يوماً — يرجى التجديد لتجنب تعليق السحب.`,
      };
    }
    if (diffDays <= 45) {
      return {
        tone: 'amber',
        label: `ينتهي خلال ${diffDays} يوماً`,
        detail: 'يُوصى برفع السجل المجدد قبل انتهاء الصلاحية.',
      };
    }
    return {
      tone: 'emerald',
      label: `ساري (${diffDays} يوماً متبقية)`,
      detail: 'السجل التجاري صالح ومطابق لسياسات الامتثال.',
    };
  }, [crExpiryDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditFinance) return;
    setIsSaving(true);
    try {
      await onSave({
        tax_number: taxNumber.trim(),
        cr_expiry_date: crExpiryDate,
        bank_iban: bankIban.trim(),
        bank_name: bankName.trim(),
        account_holder_name: accountHolderName.trim(),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const verificationItems = [
    {
      title: 'توثيق الكيان التجاري (السجل)',
      verified: store.is_business_verified,
      hint: 'يُفعّل فواتير الورش الضريبية B2B',
    },
    {
      title: 'اعتماد المتجر الميداني',
      verified: store.is_store_verified,
      hint: 'شارة «متجر معتمد» في نتائج البحث',
    },
    {
      title: 'توثيق رقم الواتساب التجاري',
      verified: store.is_whatsapp_verified,
      hint: 'استقبال إشعارات الطلبات والتسعيرات',
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 1. حالة شارات التوثيق الثلاث */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6">
        <div className="mb-4">
          <h2 className="text-[15px] font-black text-[#0F172A]">
            حالة الاعتماد والتوثيق الرسمي
          </h2>
          <p className="text-xs font-medium text-slate-500 mt-0.5">
            مؤشرات الامتثال المفعّلة على حساب متجرك من قِبل إدارة منصة غيار.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {verificationItems.map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/40 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-[#0F172A]">
                  {item.title}
                </span>
                <BadgeCheck
                  className={`w-4 h-4 shrink-0 ${
                    item.verified ? 'text-emerald-600' : 'text-slate-300'
                  }`}
                />
              </div>
              <p className="text-[11px] text-slate-500">{item.hint}</p>
              <span
                className={`self-start px-2.5 py-0.5 rounded-md text-[10.5px] font-bold border ${
                  item.verified
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {item.verified ? 'موثّق ومعتمد' : 'بانتظار الاستكمال'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. السجل التجاري والبيانات الضريبية */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-4 h-4 text-[#2563EB]" />
            <div>
              <h2 className="text-[15px] font-black text-[#0F172A]">
                الامتثال القانوني والرقم الضريبي
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                تظهر هذه البيانات في الفواتير الرسمية الصادرة للورش والشركات.
              </p>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-[11px] font-bold border shrink-0 ${
              crStatus.tone === 'emerald'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : crStatus.tone === 'amber'
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : crStatus.tone === 'rose'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            {crStatus.label}
          </span>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                الرقم الضريبي / البطاقة الضريبية
              </label>
              <input
                type="text"
                dir="ltr"
                disabled={!canEditFinance}
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                placeholder="مثال: YE-TAX-109482"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold text-[#0F172A] text-right focus:border-[#2563EB] disabled:bg-slate-50 disabled:text-slate-400 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                تاريخ انتهاء السجل التجاري
              </label>
              <input
                type="date"
                disabled={!canEditFinance}
                value={crExpiryDate}
                onChange={(e) => setCrExpiryDate(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold text-[#0F172A] focus:border-[#2563EB] disabled:bg-slate-50 disabled:text-slate-400 outline-none"
              />
            </div>
          </div>

          {crStatus.tone === 'rose' || crStatus.tone === 'amber' ? (
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center gap-2.5 text-xs font-bold text-amber-800">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>{crStatus.detail}</span>
            </div>
          ) : null}
        </div>
      </section>

      {/* 3. الحساب البنكي ونسبة العمولة */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Landmark className="w-4 h-4 text-[#2563EB]" />
            <div>
              <h2 className="text-[15px] font-black text-[#0F172A]">
                حساب تسوية المستحقات والعمولة
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                الحساب المعتمد لاستلام طلبات السحب من المحفظة المالية لمتجرك.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-black">
            <Percent className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>
              عمولة المنصة: {((store.commission_rate ?? 0.05) * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {!canEditFinance && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs font-bold text-slate-600">
              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                تعديل البيانات المالية والبنكية محصور بمالك المتجر أو المحاسب
                المعتمد فقط.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                البنك أو شركة الصرافة المعتمدة
              </label>
              <select
                disabled={!canEditFinance}
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-[#0F172A] focus:border-[#2563EB] disabled:bg-slate-50 outline-none"
              >
                <option value="بنك الكريمي للتمويل الأصغر الإسلامي">
                  بنك الكريمي للتمويل الأصغر الإسلامي
                </option>
                <option value="بنك التضامن الإسلامي الدولي">
                  بنك التضامن الإسلامي الدولي
                </option>
                <option value="بنك سبأ الإسلامي">بنك سبأ الإسلامي</option>
                <option value="البنك اليمني للإنشاء والتعمير">
                  البنك اليمني للإنشاء والتعمير
                </option>
                <option value="محفظة جيب / كاش">محفظة جيب / كاش</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                اسم صاحب الحساب (المستفيد)
              </label>
              <input
                type="text"
                disabled={!canEditFinance}
                value={accountHolderName}
                onChange={(e) => setAccountHolderName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold text-[#0F172A] focus:border-[#2563EB] disabled:bg-slate-50 outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                رقم الحساب البنكي / الآيبان (IBAN)
              </label>
              <input
                type="text"
                dir="ltr"
                disabled={!canEditFinance}
                value={bankIban}
                onChange={(e) => setBankIban(e.target.value)}
                placeholder="مثال: YE28 0010 3045 8890 1234"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 font-mono text-sm font-bold text-[#0F172A] text-right focus:border-[#2563EB] disabled:bg-slate-50 outline-none"
              />
            </div>
          </div>
        </div>

        {canEditFinance && (
          <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="h-10 px-5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>حفظ البيانات القانونية والمالية</span>
            </button>
          </div>
        )}
      </section>
    </form>
  );
};