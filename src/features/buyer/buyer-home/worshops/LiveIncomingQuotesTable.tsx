'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileText,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  ArrowLeft,
  Award,
} from 'lucide-react';
import { useToast } from "../../../../Hooks/UseContext/useToast"

export interface IncomingSellerQuote {
  id: string;
  rfqCode: string;
  vehicleTitle: string;
  partName: string;
  qty: number;
  storeName: string;
  storeRating: number;
  isStoreVerified: boolean;
  qualityLabel: string;
  conditionLabel: string;
  unitPriceYer: number;
  deliveryEtaText: string;
  deliveryMinutes: number;
  warrantyDays: number;
  receivedAgo: string;
  status: 'pending' | 'awarded';
}

export interface LiveIncomingQuotesTableProps {
  quotes?: IncomingSellerQuote[];
  onAwardQuote?: (quote: IncomingSellerQuote) => void;
}

const DEFAULT_INCOMING_QUOTES: IncomingSellerQuote[] = [
  {
    id: 'q-901',
    rfqCode: 'RFQ-4812',
    vehicleTitle: 'تويوتا هايلكس 2022',
    partName: 'صدام أمامي أصلي كامل مع الشبك',
    qty: 1,
    storeName: 'مركز الأمانة لتوريد الورش',
    storeRating: 4.9,
    isStoreVerified: true,
    qualityLabel: 'أصلي وكالة',
    conditionLabel: 'جديد',
    unitPriceYer: 82000,
    deliveryEtaText: 'خلال 45 دقيقة',
    deliveryMinutes: 45,
    warrantyDays: 180,
    receivedAgo: 'منذ 4 دقائق',
    status: 'pending',
  },
  {
    id: 'q-902',
    rfqCode: 'RFQ-4812',
    vehicleTitle: 'تويوتا هايلكس 2022',
    partName: 'صدام أمامي كامل (بديل تايواني درجة أولى)',
    qty: 1,
    storeName: 'الرواد للقطع اليابانية (جملة)',
    storeRating: 4.8,
    isStoreVerified: true,
    qualityLabel: 'بديل ممتاز',
    conditionLabel: 'جديد',
    unitPriceYer: 46500,
    deliveryEtaText: 'خلال 30 دقيقة',
    deliveryMinutes: 30,
    warrantyDays: 90,
    receivedAgo: 'منذ 7 دقائق',
    status: 'pending',
  },
  {
    id: 'q-903',
    rfqCode: 'RFQ-4809',
    vehicleTitle: 'هيونداي سنتافي 2019',
    partName: 'طقم مساعدات أمامية (يمين + يسار)',
    qty: 2,
    storeName: 'عالم القطع الكورية - جملة',
    storeRating: 4.7,
    isStoreVerified: true,
    qualityLabel: 'أصلي OEM',
    conditionLabel: 'جديد',
    unitPriceYer: 31000,
    deliveryEtaText: 'خلال ساعتين',
    deliveryMinutes: 120,
    warrantyDays: 180,
    receivedAgo: 'منذ 15 دقيقة',
    status: 'pending',
  },
  {
    id: 'q-904',
    rfqCode: 'RFQ-4805',
    vehicleTitle: 'تويوتا برادو 2020',
    partName: 'رديتر ماء ألمنيوم 4.0L',
    qty: 1,
    storeName: 'قمة المحركات والزيوت',
    storeRating: 4.9,
    isStoreVerified: true,
    qualityLabel: 'أصلي OEM',
    conditionLabel: 'جديد',
    unitPriceYer: 54000,
    deliveryEtaText: 'توصيل فوري',
    deliveryMinutes: 25,
    warrantyDays: 365,
    receivedAgo: 'منذ 22 دقيقة',
    status: 'awarded',
  },
];

export function LiveIncomingQuotesTable({
  quotes: initialQuotes = DEFAULT_INCOMING_QUOTES,
  onAwardQuote,
}: LiveIncomingQuotesTableProps) {
  const { toast } = useToast();
  const [quotes, setQuotes] = useState<IncomingSellerQuote[]>(initialQuotes);
  const [filterMode, setFilterMode] = useState<'all' | 'pending'>('all');

  const lowestPrice = useMemo(() => {
    const pending = quotes.filter((q) => q.status === 'pending');
    if (pending.length === 0) return null;
    return Math.min(...pending.map((q) => q.unitPriceYer));
  }, [quotes]);

  const fastestDelivery = useMemo(() => {
    const pending = quotes.filter((q) => q.status === 'pending');
    if (pending.length === 0) return null;
    return Math.min(...pending.map((q) => q.deliveryMinutes));
  }, [quotes]);

  const displayedQuotes = useMemo(() => {
    if (filterMode === 'pending') {
      return quotes.filter((q) => q.status === 'pending');
    }
    return quotes;
  }, [quotes, filterMode]);

  const pendingCount = quotes.filter((q) => q.status === 'pending').length;

  const handleAward = (quote: IncomingSellerQuote) => {
    setQuotes((prev) =>
      prev.map((q) => (q.id === quote.id ? { ...q, status: 'awarded' } : q))
    );
    onAwardQuote?.(quote);
    toast.success(
      `تمت ترسية عرض "${quote.storeName}" وإضافته لطلبية الورشة`,
      `الإجمالي: ${(quote.unitPriceYer * quote.qty).toLocaleString()} ر.ي`
    );
  };

  return (
    <section className="py-8 sm:py-12 bg-[#F8FAFC] font-sans" dir="rtl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* ترويسة الجدول */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-100 text-[#0057FF] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  أحدث عروض التسعير الواردة للورشة
                </h2>
                {pendingCount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black">
                    {pendingCount} عروض بانتظار الترسية
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-0.5">
                قارن أسعار الموردين وسرعة التوصيل للورشة، واعتمد العرض الأنسب بنقرة واحدة.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between sm:justify-end">
            <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-[#0A1128] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                الكل ({quotes.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('pending')}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                  filterMode === 'pending'
                    ? 'bg-[#0A1128] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                بانتظار القرار ({pendingCount})
              </button>
            </div>

            <Link
              href="/rfq"
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white border border-slate-200 hover:border-blue-300 text-xs font-black text-slate-700 hover:text-[#0057FF] transition-colors"
            >
              <span>كل طلبات التسعير</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* الجدول المتجاوب */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse min-w-[880px]">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11.5px] font-black text-slate-500">
                  <th className="py-3.5 px-5">رقم الطلب والمركبة</th>
                  <th className="py-3.5 px-4">القطعة والكمية</th>
                  <th className="py-3.5 px-4">المورد المعتمد</th>
                  <th className="py-3.5 px-4">الجودة والضمان</th>
                  <th className="py-3.5 px-4">التوصيل للورشة</th>
                  <th className="py-3.5 px-4">سعر الورشة (الإجمالي)</th>
                  <th className="py-3.5 px-5 text-left">القرار</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {displayedQuotes.map((quote) => {
                  const isAwarded = quote.status === 'awarded';
                  const isCheapest =
                    !isAwarded &&
                    lowestPrice !== null &&
                    quote.unitPriceYer === lowestPrice;
                  const isFastest =
                    !isAwarded &&
                    fastestDelivery !== null &&
                    quote.deliveryMinutes === fastestDelivery;
                  const totalYer = quote.unitPriceYer * quote.qty;

                  return (
                    <tr
                      key={quote.id}
                      className={`transition-colors ${
                        isAwarded ? 'bg-emerald-50/30' : 'hover:bg-blue-50/30'
                      }`}
                    >
                      {/* الطلب والمركبة */}
                      <td className="py-4 px-5 align-top">
                        <div className="flex items-center gap-1.5">
                          <span
                            dir="ltr"
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-mono text-[11px] font-black"
                          >
                            {quote.rfqCode}
                          </span>
                          <span className="text-[11px] font-bold text-slate-400">
                            {quote.receivedAgo}
                          </span>
                        </div>
                        <p className="font-black text-slate-900 text-xs mt-1.5">
                          {quote.vehicleTitle}
                        </p>
                      </td>

                      {/* القطعة والكمية */}
                      <td className="py-4 px-4 align-top max-w-[230px]">
                        <p className="font-extrabold text-slate-800 text-xs leading-snug">
                          {quote.partName}
                        </p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded bg-blue-50 text-[#0057FF] text-[10.5px] font-black">
                          الكمية: {quote.qty}
                        </span>
                      </td>

                      {/* المورد */}
                      <td className="py-4 px-4 align-top">
                        <div className="flex items-center gap-1">
                          <span className="font-black text-slate-900 text-xs">
                            {quote.storeName}
                          </span>
                          {quote.isStoreVerified && (
                            <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500 mt-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{quote.storeRating}</span>
                        </div>
                      </td>

                      {/* الجودة والضمان */}
                      <td className="py-4 px-4 align-top">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-black">
                          {quote.qualityLabel} ({quote.conditionLabel})
                        </span>
                        <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500 mt-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>ضمان {quote.warrantyDays} يوم</span>
                        </div>
                      </td>

                      {/* التوصيل */}
                      <td className="py-4 px-4 align-top">
                        <div className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{quote.deliveryEtaText}</span>
                        </div>
                        {isFastest && (
                          <span className="block mt-1 w-fit px-2 py-0.5 rounded bg-sky-100 text-sky-800 text-[10px] font-black">
                            الأسرع وصولاً
                          </span>
                        )}
                      </td>

                      {/* السعر */}
                      <td className="py-4 px-4 align-top">
                        <div className="flex items-baseline gap-1">
                          <span
                            dir="ltr"
                            className="text-base font-black text-slate-900"
                          >
                            {totalYer.toLocaleString()}
                          </span>
                          <span className="text-[11px] font-bold text-slate-600">
                            ر.ي
                          </span>
                        </div>
                        {quote.qty > 1 && (
                          <span className="block text-[10.5px] font-bold text-slate-400">
                            ({quote.unitPriceYer.toLocaleString()} ر.ي للقطعة)
                          </span>
                        )}
                        {isCheapest && (
                          <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-black">
                            <Award className="w-3 h-3" />
                            <span>أفضل سعر</span>
                          </span>
                        )}
                      </td>

                      {/* زر الترسية */}
                      <td className="py-4 px-5 align-top text-left">
                        {isAwarded ? (
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-black">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>تمت الترسية</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleAward(quote)}
                            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#0A1128] hover:bg-[#0057FF] text-[#FDE047] hover:text-white text-xs font-black transition-all active:scale-95 cursor-pointer shadow-xs"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>ترسية وطلب</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}