import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Percent, Scale, ArrowLeft } from 'lucide-react';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../Components/layout/Footer';

export default function CommissionPolicyPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="bg-white rounded-3xl border border-[#E5DDD0] p-6 sm:p-10 space-y-6 shadow-xs">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF6F4] text-[#0F766E] text-xs font-extrabold">
              <Scale className="w-3.5 h-3.5" />
              الشفافية المالية والمحاسبية
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#141B29]">
              سياسة العمولات والضمان المالي (Escrow)
            </h1>
            <p className="text-sm text-[#4A5568]">
              نعتمد في منصة رُوَاق المفروشات نظام قيد محاسبي مزدوج لحماية حقوق المشتري والمعرض دون أي رسوم خفية.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD0] space-y-2">
              <div className="flex items-center gap-2 font-black text-[#141B29]">
                <Percent className="w-5 h-5 text-[#C8922D]" />
                <h2>عمولة المنصة القياسية للمعارض</h2>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5568] leading-relaxed">
                تبدأ عمولة المنصة من 5% على المبيعات المكتملة، وتُحسب آلياً من صافي قيمة الفاتورة في جدول الدفعات المستحقة للتاجر. لا تُفرض أي رسوم على إضافة المنتجات أو عرضها.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD0] space-y-2">
              <div className="flex items-center gap-2 font-black text-[#141B29]">
                <ShieldCheck className="w-5 h-5 text-[#0F766E]" />
                <h2>حماية المدفوعات المعلّقة (Escrow)</h2>
              </div>
              <p className="text-xs sm:text-sm text-[#4A5568] leading-relaxed">
                يُودع مبلغ الطلب في رصيد الضمان المعلق للتاجر فور التحقق من السداد، ولا يتحول إلى الرصيد المتاح للسحب إلا بعد تأكيد العميل استلام الأثاث وتركيبه بسلامة تامة.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/register?role=seller"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141B29] text-white text-xs sm:text-sm font-bold"
            >
              <span>تسجيل معرض جديد</span>
              <ArrowLeft className="w-4 h-4 text-[#FBBF24]" />
            </Link>
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#D4C8B4] text-[#141B29] text-xs sm:text-sm font-bold"
            >
              <span>الأسئلة الشائعة</span>
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
