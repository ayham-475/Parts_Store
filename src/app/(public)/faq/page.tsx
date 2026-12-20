'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { HelpCircle, ChevronDown, Search } from 'lucide-react';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../Components/layout/Footer';

const FAQ_ITEMS = [
  {
    q: 'كيف أضمن أن الأثاث يتناسب مع مقاس غرفتي؟',
    a: 'يمكنك حفظ أبعاد غرفك (الطول × العرض × الارتفاع) في صفحة "غرفي ومقاساتي"، وسيقوم النظام تلقائياً بفحص التوافق في كل صفحة منتج وحساب ممر الحركة المريح قبل الشراء.',
  },
  {
    q: 'هل السعر المعروض يشمل التوصيل والتركيب المنزلي؟',
    a: 'معظم القطع والأطقم الكبرى تشمل التركيب المنزلي مجاناً، ويظهر ذلك بوضوح في بطاقة المنتج. كما يمكنك استخدام كود HEAVY للطلبات المؤهلة للحصول على شحن وتركيب مجاني.',
  },
  {
    q: 'هل يمكنني طلب تفصيل كنب أو مجلس عربي بألوان ومقاسات خاصة؟',
    a: 'نعم! عبر صفحة "طلب تسعير وتفصيل خاص (RFQ)" يمكنك إرسال أبعاد الغرفة، نوع القماش أو الخشب، والكمية المطلوبة لتصلك عروض أسعار مباشرة من المعارض والمصانع الموثقة.',
  },
  {
    q: 'كيف يحفظ نظام الضمان المالي (Escrow) أموالي عند الدفع الإلكتروني؟',
    a: 'عند تحويل المبلغ أو السداد عبر المحافظ البنكية، يظل المبلغ محفوظاً في حساب الضمان ولا يُصرف للمعرض إلا بعد تأكيدك استلام الأثاث وتركيبه ومطابقته للمواصفات.',
  },
  {
    q: 'ما مدة الضمان وسياسة الاسترجاع والاستبدال؟',
    a: 'توفر المعارض الموثقة ضماناً يصل إلى 5 سنوات على الهياكل الخشبية وإمكانية استرجاع أو استبدال خلال 7 إلى 14 يوماً وفق سياسة كل معرض المعتمدة.',
  },
  {
    q: 'هل توجد أسعار خاصة لمكاتب التصميم الداخلي والفنادق (B2B)؟',
    a: 'نعم، عند إنشاء حساب "مهندس ديكور / فندق / شركة مشاريع"، يتم تفعيل أسعار الجملة B2B تلقائياً في الكتالوج مع إمكانية طلب فواتير ضريبية وعقود توريد مجمعة.',
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [filter, setFilter] = useState('');

  const filtered = FAQ_ITEMS.filter(
    (item) =>
      !filter.trim() ||
      item.q.includes(filter.trim()) ||
      item.a.includes(filter.trim())
  );

  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="rounded-3xl bg-[#141B29] text-white p-6 sm:p-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#FDE68A] text-xs font-extrabold">
            <HelpCircle className="w-4 h-4" />
            <span>مركز المساعدة</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">الأسئلة الشائعة</h1>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="ابحث في الأسئلة..."
              className="w-full bg-white text-[#141B29] rounded-xl pr-10 pl-4 py-2.5 text-sm font-medium focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-[#E5DDD0] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-right font-black text-sm sm:text-base text-[#141B29] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#C8922D] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-[#4A5568] leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center pt-4">
          <Link
            href="/#contact"
            className="inline-flex items-center px-6 py-3 rounded-xl bg-[#141B29] text-white text-sm font-bold"
          >
            لم تجد إجابتك؟ تواصل معنا مباشرة
          </Link>
        </div>
      </div>

      <Footer />
    </main>
  );
}
