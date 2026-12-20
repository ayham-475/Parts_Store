'use client';

import React from 'react';
import Link from 'next/link';
import {
  Target,
  ShieldCheck,
  Zap,
  Users,
  Wrench,
  TrendingUp,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';

export default function AboutSection() {
  return (
    <section
      className="py-12 sm:py-16 lg:py-20 bg-white relative overflow-hidden border-t border-slate-100"
      dir="rtl"
    >
      {/* عناصر تزيينية خلفية */}
      <div className="absolute top-0 right-0 w-[400px] sm:w-[500px] h-[400px] sm:h-[500px] bg-zinc-50 rounded-full blur-3xl opacity-70 -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[320px] sm:w-[400px] h-[320px] sm:h-[400px] bg-red-50 rounded-full blur-3xl opacity-60 translate-y-1/3 -translate-x-1/3 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* القسم الرئيسي */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-14 lg:gap-16 items-center mb-14 sm:mb-20">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-50 text-[#DC2626] text-xs sm:text-sm font-extrabold mb-4 sm:mb-6 border border-red-200">
              <Target className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>من نحن</span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-black text-[#18181B] leading-[1.22] mb-4 sm:mb-6">
              جودة أصلية ومضمونة{' '}
              <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#DC2626] to-[#EF4444]">
                لكل قطعة غيار
              </span>{' '}
              لسيارتك
            </h2>

            <p className="text-zinc-600 text-[14.5px] sm:text-base lg:text-lg leading-relaxed mb-6 sm:mb-8 font-medium">
              نوفر لك في{' '}
              <strong className="text-[#18181B] font-black">
                متجر غِـيَـار
              </strong>{' '}
              تجربة تسوق إلكترونية موثوقة وسريعة لقطع الغيار الأصلية والبديلة المعتمدة، مع ضمان التوافق والوضوح الكامل في الأسعار وسرعة التوصيل.
            </p>

            <ul className="space-y-3 sm:space-y-4 mb-7 sm:mb-10">
              {[
                'مطابقة دقيقة للقطع عبر رقم الهيكل (VIN) أو رقم القطعة الأصلي (OEM).',
                'مخزون منظم ومحدّث يضمن لك توفر القطع الأساسية وسرعة التجهيز.',
                'أسعار واضحة وشفافة مع ضمان الاستبدال والاسترجاع وفق سياسة المتجر.',
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <div className="mt-0.5 sm:mt-1 bg-emerald-100 p-1 rounded-full shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
                  </div>
                  <span className="text-zinc-700 text-xs sm:text-sm lg:text-base font-bold leading-relaxed">
                    {item}
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href="#products"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#18181B] hover:bg-[#DC2626] text-white font-black text-xs sm:text-sm px-7 sm:px-8 h-12 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-zinc-900/15"
            >
              <span>تصفح قطع الغيار الآن</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          {/* التكوين البصري وبطاقات الإحصائيات */}
          <div className="relative py-2 sm:py-0">
            <div className="relative h-[350px] sm:h-[410px] lg:h-[450px] w-full rounded-[24px] sm:rounded-3xl bg-gradient-to-br from-[#09090B] to-[#18181B] p-6 sm:p-8 overflow-hidden shadow-2xl border border-zinc-800 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                <div className="w-52 h-52 sm:w-64 sm:h-64 border border-[#DC2626] rounded-full animate-[spin_20s_linear_infinite]" />
                <div className="absolute w-64 h-64 sm:w-80 sm:h-80 border border-dashed border-amber-400 rounded-full animate-[spin_30s_linear_infinite_reverse]" />
              </div>

              <div className="relative z-10 text-center px-2">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#DC2626] rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-xl sm:rotate-12 hover:rotate-0 transition-transform duration-500">
                  <Wrench className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white mb-2">
                  متجر غيار المعتمد
                </h3>
                <p className="text-zinc-400 text-xs sm:text-sm max-w-xs mx-auto leading-relaxed font-medium">
                  جودة أصلية، مطابقة فورية لسيارتك، وتجهيز سريع للطلبات في نفس اليوم.
                </p>
              </div>
            </div>

            <div className="absolute bottom-3 right-3 sm:-bottom-5 sm:-right-3 lg:-bottom-6 lg:-right-6 bg-white/95 backdrop-blur-xs p-3 sm:p-4 lg:p-5 rounded-2xl shadow-xl border border-zinc-200 flex items-center gap-3 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shrink-0">
                <Users className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <span
                  dir="ltr"
                  className="block text-lg sm:text-2xl font-black text-[#18181B] text-right leading-none"
                >
                  +15K
                </span>
                <span className="text-[11px] sm:text-xs font-extrabold text-zinc-500 mt-1 block">
                  عميل راضٍ في اليمن
                </span>
              </div>
            </div>

            <div className="absolute top-3 left-3 sm:top-8 sm:-left-3 lg:top-12 lg:-left-6 bg-white/95 backdrop-blur-xs p-3 sm:p-4 lg:p-5 rounded-2xl shadow-xl border border-zinc-200 flex items-center gap-3 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-50 rounded-full flex items-center justify-center text-[#DC2626] shrink-0">
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <span
                  dir="ltr"
                  className="block text-lg sm:text-2xl font-black text-[#18181B] text-right leading-none"
                >
                  +8,500
                </span>
                <span className="text-[11px] sm:text-xs font-extrabold text-zinc-500 mt-1 block">
                  قطعة أصلية متوفرة
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* شبكة ركائز القيم الأساسية */}
        <div className="mt-14 sm:mt-20 lg:mt-24">
          <div className="text-center mb-8 sm:mb-12">
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#18181B] mb-2 sm:mb-3">
              لماذا يختارنا العملاء؟
            </h3>
            <p className="text-zinc-500 text-xs sm:text-sm max-w-xl mx-auto font-medium">
              نلتزم بتقديم تجربة تسوق استثنائية مبنية على الشفافية، السرعة، والموثوقية.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            <ValueCard
              icon={<ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7" />}
              title="جودة مضمونة 100%"
              desc="جميع القطع، سواء الأصلية أو البديلة المعتمدة، تخضع للفحص وتأتي مع سياسة استرجاع واضحة لضمان حقوقك."
              color="blue"
            />
            <ValueCard
              icon={<Zap className="w-6 h-6 sm:w-7 sm:h-7" />}
              title="سرعة في التجهيز والتوصيل"
              desc="وقت سيارتك المتعطلة مهم، لذلك نجهز طلبك فوراً ونوصله لباب منزلك في صنعاء والمحافظات في أوقات قياسية."
              color="amber"
            />
            <div className="sm:col-span-2 lg:col-span-1">
              <ValueCard
                icon={<Target className="w-6 h-6 sm:w-7 sm:h-7" />}
                title="دقة التوافق التقني"
                desc="وداعاً للقطع غير المطابقة. البحث برقم الهيكل (VIN) ورقم القطعة (OEM) يضمن لك شراء القطعة الصحيحة تماماً."
                color="slate"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// --- Helper Component: Value Card ---
function ValueCard({
  icon,
  title,
  desc,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  color: 'blue' | 'amber' | 'slate';
}) {
  const colorStyles = {
    blue: 'bg-red-50 text-[#DC2626] border-red-100 group-hover:bg-[#DC2626] group-hover:text-white',
    amber:
      'bg-amber-50 text-amber-600 border-amber-100 group-hover:bg-amber-500 group-hover:text-white',
    slate:
      'bg-zinc-100 text-[#18181B] border-zinc-200 group-hover:bg-[#18181B] group-hover:text-white',
  };

  return (
    <div className="group h-full bg-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-xl transition-all duration-300 lg:hover:-translate-y-2">
      <div
        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 transition-colors duration-300 border ${colorStyles[color]}`}
      >
        {icon}
      </div>
      <h4 className="text-lg sm:text-xl font-black text-slate-900 mb-2 sm:mb-3">
        {title}
      </h4>
      <p className="text-slate-500 text-xs sm:text-sm leading-relaxed group-hover:text-slate-600 transition-colors font-medium">
        {desc}
      </p>
    </div>
  );
}