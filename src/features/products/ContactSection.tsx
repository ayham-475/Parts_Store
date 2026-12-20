'use client';

import React, { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Send,
  Clock,
  HeadphonesIcon,
  CheckCircle2,
  ArrowLeft,
  ChevronDown,
} from 'lucide-react';

export default function ContactSection() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1000);
  };

  return (
    <section
      className="py-12 sm:py-16 bg-white relative overflow-hidden border-t border-slate-100"
      dir="rtl"
    >
      {/* خلفية جمالية ناعمة */}
      <div className="absolute top-0 inset-x-0 h-80 bg-gradient-to-b from-slate-50 to-white pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ترويسة القسم */}
        <div className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 bg-red-50 text-[#DC2626] rounded-2xl mb-3 sm:mb-4 shadow-2xs border border-red-100">
            <HeadphonesIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#18181B] mb-2 sm:mb-3">
            كيف يمكننا <span className="text-[#DC2626]">مساعدتك؟</span>
          </h2>
          <p className="text-zinc-500 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed font-medium">
            فريقنا الفني متواجد دائماً للرد على استفساراتك ومساعدتك في اختيار القطعة المناسبة لسيارتك.
          </p>
        </div>

        {/* حاوية التواصل المتجاوبة */}
        <div className="bg-white rounded-[24px] sm:rounded-[2rem] shadow-xl shadow-zinc-200/60 overflow-hidden flex flex-col lg:flex-row border border-zinc-200">
          {/* الجانب الأول: نموذج التواصل */}
          <div className="lg:w-3/5 p-5 sm:p-8">
            {isSubmitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center animate-in fade-in zoom-in-95 duration-300 py-8 sm:py-10">
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4 border border-emerald-100">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                </div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-2">
                  تم استلام رسالتك بنجاح!
                </h3>
                <p className="text-slate-500 text-xs sm:text-sm mb-6 max-w-xs mx-auto leading-relaxed font-medium">
                  شكراً لتواصلك معنا. سيقوم فريقنا بالرد عليك في أقرب وقت ممكن.
                </p>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="text-blue-600 text-xs sm:text-sm font-extrabold hover:text-blue-700 flex items-center gap-1.5 bg-blue-50 px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>إرسال رسالة أخرى</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="h-full flex flex-col">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <InputField
                    label="الاسم الكامل"
                    placeholder="محمد عبدالله"
                    type="text"
                  />
                  <InputField
                    label="رقم الهاتف"
                    placeholder="770 123 456"
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                    نوع الاستفسار
                  </label>
                  <div className="relative">
                    <select className="w-full h-11 appearance-none bg-zinc-50 border border-zinc-200 text-zinc-700 px-3.5 pl-9 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#DC2626] focus:bg-white transition-all cursor-pointer">
                      <option>استفسار عن توافق قطعة غيار</option>
                      <option>استفسار عن طلب / تتبع شحنة</option>
                      <option>استبدال أو ضمان قطعة</option>
                      <option>أخرى</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  </div>
                </div>

                <div className="mb-6 flex-1">
                  <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                    تفاصيل الرسالة
                  </label>
                  <textarea
                    rows={4}
                    placeholder="اكتب رسالتك أو مشكلتك هنا بالتفصيل..."
                    className="w-full bg-slate-50 border border-slate-200 text-slate-700 py-3 px-3.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none min-h-[110px]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto sm:mr-auto h-12 bg-[#DC2626] hover:bg-[#B91C1C] disabled:bg-red-400 text-white font-black px-7 text-sm rounded-xl flex items-center justify-center gap-2 shadow-md shadow-red-600/20 transition-all active:scale-[0.98] cursor-pointer"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>إرسال الرسالة</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* الجانب الثاني: معلومات التواصل (متكيفة مع الجوال والتابلت والحاسوب) */}
          <div className="lg:w-2/5 bg-slate-50/90 p-5 sm:p-8 relative overflow-hidden border-t lg:border-t-0 lg:border-r border-slate-200/80 flex flex-col justify-between">
            <div className="absolute top-0 left-0 w-40 h-40 bg-blue-100/50 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-40 h-40 bg-amber-100/40 rounded-full blur-3xl translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="relative z-10">
              <h3 className="text-lg font-black text-slate-900 mb-1">
                معلومات الاتصال المباشر
              </h3>
              <p className="text-slate-500 text-xs mb-6 font-medium">
                يسعدنا استقبالك في مقرنا أو الرد عليك هاتفياً.
              </p>

              {/* شبكة 1 عمود في الجوال، 3 أعمدة متجاورة في التابلت، 1 عمود في الحاسوب */}
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4 sm:gap-3 lg:gap-5">
                <ContactInfoCard
                  icon={<Phone className="w-4 h-4" />}
                  title="الدعم والمبيعات"
                  value="+967 779 549 785"
                  href="tel:+967779549785"
                  isLtr
                />
                <ContactInfoCard
                  icon={<Mail className="w-4 h-4" />}
                  title="البريد الإلكتروني"
                  value="support@ghyar.com"
                  href="mailto:support@ghyar.com"
                  isLtr
                />
                <ContactInfoCard
                  icon={<MapPin className="w-4 h-4" />}
                  title="المركز الرئيسي"
                  value="صنعاء، شارع الستين"
                />
              </div>
            </div>

            {/* بطاقة ساعات العمل */}
            <div className="mt-6 lg:mt-8 bg-white border border-slate-200 rounded-xl p-4 relative z-10 shadow-2xs">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <h4 className="font-extrabold text-slate-800 text-xs sm:text-sm">
                    ساعات العمل
                  </h4>
                </div>
                <div className="flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span className="text-[10px] font-extrabold text-emerald-700">
                    متاح الآن
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                من السبت إلى الخميس: 8:00 ص - 8:00 م
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// --- Helper Components ---

function ContactInfoCard({
  icon,
  title,
  value,
  href,
  isLtr = false,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  href?: string;
  isLtr?: boolean;
}) {
  const content = (
    <div className="flex items-center gap-3 group bg-white lg:bg-transparent p-3 lg:p-0 rounded-xl border border-slate-200/70 lg:border-none">
      <div className="w-10 h-10 bg-white border border-zinc-200 rounded-xl flex items-center justify-center text-[#DC2626] group-hover:bg-red-50 group-hover:border-red-200 transition-colors shadow-2xs shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <h4 className="text-[11px] font-bold text-zinc-400 mb-0.5">{title}</h4>
        <p
          className="text-xs sm:text-sm font-extrabold text-zinc-800 group-hover:text-[#DC2626] transition-colors truncate"
          dir={isLtr ? 'ltr' : 'rtl'}
        >
          {value}
        </p>
      </div>
    </div>
  );

  return href ? (
    <a href={href} className="block">
      {content}
    </a>
  ) : (
    content
  );
}

function InputField({
  label,
  placeholder,
  type,
  inputMode,
  dir = 'rtl',
}: {
  label: string;
  placeholder: string;
  type: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  dir?: 'rtl' | 'ltr';
}) {
  return (
    <div>
      <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
        {label}
      </label>
      <input
        type={type}
        inputMode={inputMode}
        placeholder={placeholder}
        dir={dir}
        required
        className={`w-full h-11 bg-slate-50 border border-slate-200 text-slate-700 px-3.5 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all placeholder:text-slate-400 ${
          dir === 'ltr' ? 'text-left' : 'text-right'
        }`}
      />
    </div>
  );
}