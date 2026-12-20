'use client';

import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Ruler,
  Truck,
  Landmark,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';

const PILLARS = [
  {
    icon: Ruler,
    title: 'مطابقة دقيقة لمقاسات الغرف',
    description:
      'احفظ أبعاد صالتك وغرف النوم لتحصل على تنبيه فوري بملاءمة أي طقم قبل الشراء مع إمكانية التفصيل الخاص.',
    tone: 'bg-[#EEF6F4] text-[#0F766E]',
  },
  {
    icon: ShieldCheck,
    title: 'ضمان حقيقي حتى 5 سنوات',
    description:
      'نعتمد في معارضنا على أخشاب الزان والبلوط المعالجة وأقمشة المخمل المقاومة مع شهادة ضمان إلكترونية موثقة.',
    tone: 'bg-[#FDF8EE] text-[#C8922D]',
  },
  {
    icon: Landmark,
    title: 'حماية مالية ومحاسبية متكاملة',
    description:
      'يُحتفظ بمبلغ طلبك في الضمان المالي (Escrow) ولا يُحول لحساب المعرض إلا بعد تأكيدك استلام الأثاث وتركيبه.',
    tone: 'bg-slate-100 text-[#141B29]',
  },
  {
    icon: Truck,
    title: 'توصيل وتركيب احترافي في الموقع',
    description:
      'فرق فنية متخصصة لنقل القطع وتغليفها وتركيب الغرف والخزائن بدقة داخل منزلك أو مشروعك التجاري.',
    tone: 'bg-[#EEF6F4] text-[#0F766E]',
  },
];

const STATS = [
  { value: '+1,200', label: 'قطعة وطقم أثاث فاخر' },
  { value: '5 سنوات', label: 'ضمان هيكلي على الأخشاب' },
  { value: '100%', label: 'حماية الدفع عند الاستلام' },
  { value: '24 - 48 س', label: 'سرعة التوصيل والتركيب' },
];

export default function AboutSection() {
  return (
    <section className="py-12 md:py-16 bg-white border-t border-[#E5DDD0]/60" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E5DDD0] text-xs font-extrabold text-[#9A6F26]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>معايير رُوَاق المفروشات</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-[#141B29] leading-snug">
              لماذا يثق بنا أصحاب المنازل ومكاتب التصميم الداخلي؟
            </h2>

            <p className="text-sm sm:text-base text-[#4A5568] leading-relaxed">
              تجمع منصة رُوَاق المفروشات بين الحرفية الأصيلة في صناعة الأثاث والنظام المحاسبي والإداري الدقيق، لتضمن للعميل جودة المظهر، وضوح التسعير الضريبي، وسلاسة التنفيذ من اختيار المقاس حتى التركيب النهائي.
            </p>

            {/* إحصائيات */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD0]"
                >
                  <p className="text-xl sm:text-2xl font-black text-[#141B29]">
                    {stat.value}
                  </p>
                  <p className="text-xs font-bold text-[#64748B] mt-1">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/register?role=workshop"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141B29] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-bold transition-colors"
              >
                <span>انضم كبوابة مهندسين وشركات</span>
                <ArrowLeft className="w-4 h-4 text-[#FBBF24]" />
              </Link>
              <Link
                href="/faq"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#FDF8EE] border border-[#E5DDD0] text-[#141B29] text-xs sm:text-sm font-bold transition-colors"
              >
                <span>الأسئلة الشائعة</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-[#E5DDD0] bg-[#FAF8F5]/70 p-6 hover:bg-white hover:shadow-md transition-all"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl ${item.tone} flex items-center justify-center mb-4`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-black text-[#141B29] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4A5568] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
