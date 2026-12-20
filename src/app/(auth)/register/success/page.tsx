import React from 'react';
import Link from 'next/link';
import { Check, CarFront, ShieldCheck } from 'lucide-react';

export default function RegistrationSuccessPage() {
  return (
    <div className="min-h-screen bg-[#051C2C] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-[500px] bg-white rounded-[2rem] shadow-2xl p-10 text-center">
        
        {/* أيقونة النجاح */}
        <div className="mx-auto w-20 h-20 rounded-full bg-[#10B981] flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/30">
          <Check className="w-10 h-10 text-white stroke-[3]" />
        </div>

        {/* نصوص التأكيد */}
        <h1 className="text-[28px] font-black text-[#0F172A] mb-2">
          تم إنشاء الحساب بنجاح!
        </h1>
        <h2 className="text-lg font-extrabold text-[#10B981] mb-6">
          أهلاً بك في منصة غيار لقطع الغيار في اليمن
        </h2>

        <p className="text-[15px] font-semibold text-slate-500 leading-relaxed max-w-[80%] mx-auto mb-8">
          حسابك أصبح جاهزاً بالكامل الآن. <br/>
          يمكنك استكشاف أكبر سوق تشليح وطلب القطع لسيارتك.
        </p>

        {/* بطاقات المزايا / الخطوات التالية */}
        <div className="space-y-3 mb-8">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
               <CarFront className="w-5 h-5 text-red-500" />
            </div>
            <div className="text-right">
              <h3 className="font-bold text-[#0F172A] text-[15px]">كراج سياراتك الرقمي</h3>
              <p className="text-[12px] font-semibold text-slate-500 mt-0.5">احفظ سيارتك لتصلك عروض القطع المتوافقة فوراً</p>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
             <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
               <ShieldCheck className="w-5 h-5 text-slate-600" />
            </div>
            <div className="text-right">
              <h3 className="font-bold text-[#0F172A] text-[15px]">أموالك محجوزة ومضمونة</h3>
              <p className="text-[12px] font-semibold text-slate-500 mt-0.5">لن يُسلّم المبلغ للمتجر إلا بعد فحصك واستلامك</p>
            </div>
          </div>
        </div>

        {/* أزرار الإجراءات */}
        <Link
          href="/"
          className="flex w-full h-14 rounded-xl bg-[#051C2C] hover:bg-[#0A2E46] text-white font-black text-[17px] items-center justify-center transition-colors shadow-lg shadow-[#051C2C]/20"
        >
          الانتقال إلى الرئيسية وابدأ الآن ←
        </Link>
        
        <div className="mt-6">
           <Link href="/garage/add" className="text-[14px] font-bold text-slate-600 hover:text-slate-800 transition-colors">
              أو <span className="text-[#F97316] hover:underline">إضافة سيارتك للكراج أولاً</span>
           </Link>
        </div>

      </div>
    </div>
  );
}