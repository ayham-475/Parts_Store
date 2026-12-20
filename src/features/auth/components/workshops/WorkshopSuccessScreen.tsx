'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { useRegisterWorkshop } from '../../hooks/useRegisterWorkshop';

export function WorkshopSuccessScreen() {
  const { formData, referenceCode } = useRegisterWorkshop();

  return (
    <div
      className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-4"
      dir="rtl"
    >
      <div className="w-full max-w-[540px] bg-white rounded-[28px] shadow-xl shadow-slate-200/70 border border-slate-200/80 p-8 sm:p-10 text-center">
        <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-10 h-10 text-emerald-600" />
        </div>

        <span className="inline-block px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[12px] font-extrabold mb-3">
          حالة الورشة: قيد المراجعة الإدارية (Pending)[cite: 3, 5]
        </span>

        <h1 className="text-[24px] font-black text-[#0F172A]">
          تم استلام ملف ورشتك بنجاح!
        </h1>
        <p className="text-[14px] font-bold text-slate-500 mt-2 leading-relaxed">
          شكراً لتسجيل{' '}
          <strong className="text-[#0F172A]">{formData.workshop_name}</strong>{' '}
          في شبكة قطاع الأعمال (B2B) لمنصة «غيار». سنراجع السجل التجاري والرقم
          الضريبي لتفعيل صلاحيات طلبات التسعير الفورية وأسعار الورش[cite: 3].
        </p>

        <div className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-right space-y-2.5 text-[13px]">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-500">رقم المرجع الموحد:</span>
            <span dir="ltr" className="font-black text-[#0057FF]">
              {referenceCode}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-500">السجل التجاري:</span>
            <span dir="ltr" className="font-bold text-[#0F172A]">
              {formData.commercial_register}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-500">
              المدة المتوقعة للاعتماد:
            </span>
            <span className="font-extrabold text-slate-700">
              خلال 24 ساعة عمل
            </span>
          </div>
        </div>

        <div className="mt-7 flex flex-col sm:flex-row gap-3">
          <Link
            href="/login"
            className="flex-1 h-12 rounded-xl bg-[#0057FF] hover:bg-blue-700 text-white font-black text-[14px] flex items-center justify-center transition-colors"
          >
            الانتقال إلى تسجيل الدخول
          </Link>
          <Link
            href="/"
            className="flex-1 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] font-extrabold text-[14px] flex items-center justify-center transition-colors"
          >
            العودة للصفحة الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}