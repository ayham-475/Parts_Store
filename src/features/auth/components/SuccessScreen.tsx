'use client';

import React, { useState } from 'react';
import {
  Check,
  FileCheck,
  ShieldCheck,
  PlayCircle,
  Copy,
  ShoppingBag,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useRegisterstore } from '../hooks/useRegisterStore';

type AccountRole = 'customer' | 'store' | 'workshop';

interface SuccessScreenProps {
  accountType?: AccountRole;
  userName?: string;
  requestCode?: string;
}

export const SuccessScreen = ({
  accountType = 'store',
  userName,
  requestCode,
}: SuccessScreenProps) => {
  const { formDatastore } = useRegisterstore();
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const isCustomer = accountType === 'customer';
  const isWorkshop = accountType === 'workshop';

  // استخدام الاسم الحقيقي الممرر أو اسم المتجر من الـ Context بدلاً من النص الثابت
  const displayName =
    userName?.trim() ||
    (!isCustomer && formDatastore?.store_name?.trim()) ||
    'شريكنا العزيز';

  // في الإنتاج يأتي الرقم من استجابة الباك إند (requestCode)
  const displayCode =
    requestCode?.trim() ||
    (isWorkshop ? '#WRK-PENDING' : '#TRD-PENDING');

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(displayCode);
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2500);
    } catch {
      setCopyStatus('error');
      setTimeout(() => setCopyStatus('idle'), 3000);
    }
  };

  return (
    <div
      className="animate-in zoom-in-95 fade-in duration-500 flex flex-col items-center justify-center text-center py-6 px-4"
      dir="rtl"
    >
      {/* الشعار والأيقونة العلوية */}
      <div className="mb-6 flex flex-col items-center">
        <div className="flex items-center gap-2 mb-8 opacity-80">
          <div className="w-8 h-8 rounded-full border border-blue-500/30 flex items-center justify-center bg-blue-50">
            <div className="w-4 h-2 bg-yellow-500 rounded-t-full" />
          </div>
          <span className="text-[20px] font-black text-[#0F172A]">غِـيَـار</span>
        </div>

        {/* دائرة النجاح */}
        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center relative mb-4">
          <div className="absolute inset-0 bg-[#0057FF] opacity-10 rounded-full animate-ping motion-reduce:animate-none" />
          <div className="w-14 h-14 bg-[#0057FF] rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30 relative z-10">
            <Check className="w-7 h-7 text-white" strokeWidth={3} />
          </div>
        </div>
      </div>

      {/* النصوص الرئيسية حسب نوع الحساب */}
      <h1 className="text-[26px] font-black text-[#0F172A] mb-2">
        {isCustomer ? 'تم إنشاء حسابك بنجاح' : 'تم إرسال طلبك بنجاح'}
      </h1>
      <p className="text-[16px] font-black text-[#0057FF] mb-4">
        أهلاً بك، {displayName}
      </p>
      <p className="text-[13px] font-bold text-slate-500 max-w-[340px] leading-relaxed mb-8">
        {isCustomer
          ? 'حسابك جاهز الآن! يمكنك البحث عن قطع غيار سيارتك أو إرسال طلب تسعير مباشر لأقرب المتاجر.'
          : isWorkshop
            ? 'تم استلام طلب تسجيل ورشتك، وسيقوم فريقنا بمراجعة السجل التجاري وتفعيل مزايا الجملة خلال 24-48 ساعة عمل.'
            : 'تم استلام طلب إنشاء حسابك كتاجر، وسيتم مراجعة وثائقك وتفعيل المتجر من قبل فريقنا خلال 24-48 ساعة عمل.'}
      </p>

      {/* مسار العميل الفرد: دخول مباشر للتسوق دون بطاقة انتظار */}
      {isCustomer ? (
        <div className="w-full max-w-[360px] space-y-3 mb-6">
          <Link
            href="/"
            className="w-full bg-[#0057FF] hover:bg-blue-700 text-white h-[50px] rounded-xl text-[14px] font-black transition-colors shadow-md shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            ابدأ التسوق الآن
          </Link>
          <Link
            href="/login"
            className="w-full bg-[#F1F5F9] hover:bg-slate-200 text-[#0F172A] h-[48px] rounded-xl text-[13px] font-black transition-colors flex items-center justify-center"
          >
            الانتقال لتسجيل الدخول
          </Link>
        </div>
      ) : (
        <>
          {/* بطاقة رقم الطلب للتاجر والورشة مع زر النسخ والتغذية الراجعة */}
          <div className="w-full max-w-[360px] bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm">
            <p className="text-[12px] font-bold text-slate-500 mb-1">
              الرقم المرجعي للطلب
            </p>
            <div className="flex items-center justify-center gap-2 mb-3">
              <p
                className="text-[22px] font-black text-[#0F172A] tracking-wider"
                dir="ltr"
              >
                {displayCode}
              </p>
              <button
                type="button"
                onClick={handleCopyCode}
                aria-label="نسخ الرقم المرجعي للطلب"
                className="p-2 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-[#0057FF] hover:border-blue-200 transition-colors cursor-pointer"
              >
                {copyStatus === 'copied' ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>

            {copyStatus === 'copied' && (
              <p
                role="status"
                className="text-[11px] font-bold text-emerald-600 mb-3"
              >
                تم نسخ الرقم المرجعي بنجاح.
              </p>
            )}
            {copyStatus === 'error' && (
              <p
                role="alert"
                className="text-[11px] font-bold text-red-600 mb-3 flex items-center justify-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                تعذر النسخ التلقائي، يرجى نسخ الرقم يدوياً.
              </p>
            )}

            <div className="space-y-2.5 mt-4">
              <Link
                href={isWorkshop ? '/workshop/dashboard' : '/seller/dashboard'}
                className="w-full bg-[#0057FF] hover:bg-blue-700 text-white h-[48px] rounded-xl text-[14px] font-black transition-colors shadow-md shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center"
              >
                متابعة حالة الطلب
              </Link>
              <Link
                href="/"
                className="w-full bg-white hover:bg-slate-100 border border-slate-200 text-[#0F172A] h-[44px] rounded-xl text-[12px] font-black transition-colors flex items-center justify-center"
              >
                التصفح كعميل لحين اعتماد الحساب
              </Link>
            </div>
          </div>

          {/* الخطوات القادمة (التايم لاين المصغر) */}
          <div className="w-full max-w-[400px]">
            <p className="text-[13px] font-black text-[#0F172A] mb-4">
              ما الذي يليه؟
            </p>

            <div className="flex justify-between items-center bg-white border border-slate-200 rounded-2xl p-5 relative shadow-sm">
              <div className="absolute top-[34px] left-10 right-10 h-[2px] border-t-[2px] border-dashed border-slate-200 z-0" />

              <div className="relative z-10 flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                  <FileCheck className="w-5 h-5 text-[#0057FF]" />
                </div>
                <span className="text-[11px] font-black text-[#0F172A]">
                  مراجعة الوثائق
                </span>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-2 opacity-60">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-slate-400" />
                </div>
                <span className="text-[11px] font-bold text-slate-500">
                  تفعيل الحساب
                </span>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-2 opacity-60">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                  <PlayCircle className="w-5 h-5 text-slate-400" />
                </div>
                <span className="text-[11px] font-bold text-slate-500">
                  {isWorkshop ? 'طلب عروض الجملة' : 'بدء البيع بالمنصة'}
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* الشعار السفلي */}
      <p className="mt-8 text-[14px] font-black text-[#D97706]">
        {isCustomer ? 'غِيار — قطعتك الصح بأسرع وقت' : 'معاً لنجاح أعمالك'}
      </p>
    </div>
  );
};