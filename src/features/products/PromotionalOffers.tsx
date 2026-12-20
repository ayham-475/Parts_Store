'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Copy,
  Check,
  Clock,
  ArrowLeft,
  Gift,
  Building2,
} from 'lucide-react';

interface PromoCouponCard {
  code: string;
  badge: string;
  title: string;
  description: string;
  highlight: string;
  href: string;
  ctaLabel: string;
}

const PROMO_CARDS: PromoCouponCard[] = [
  {
    code: 'RIWAQ15',
    badge: 'خصم موسمي 15%',
    title: 'خصم 15% على أطقم غرف النوم والكنب',
    description:
      'يسري على جميع الطلبات بدءاً من 100,000 ر.ي وبحد أقصى للخصم 90,000 ر.ي مع تركيب احترافي.',
    highlight: 'وفر حتى 90,000 ر.ي',
    href: '/products',
    ctaLabel: 'تسوق التشكيلة',
  },
  {
    code: 'VIP20',
    badge: 'للفلل والغرف المتكاملة',
    title: 'خصم فوري 20,000 ر.ي لتأثيث الغرف المتكاملة',
    description:
      'خصم مباشر يطبّق تلقائياً عند تجاوز سلة المشتريات 250,000 ر.ي لتجهيز الغرف والمشاريع.',
    highlight: 'خصم 20,000 ر.ي',
    href: '/packages',
    ctaLabel: 'عرض باقات التجهيز',
  },
];

export default function PromotionalOffers() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(14 * 3600 + 28 * 60 + 45);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 12 * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2500);
    } catch {
      setCopiedCode(code);
    }
  };

  return (
    <section
      id="offers"
      className="py-12 md:py-16 bg-linear-to-b from-[#FAF8F5] to-white"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* رأس العروض مع مؤقت تنازلي */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-extrabold mb-3">
              <Gift className="w-3.5 h-3.5" />
              <span>عروض وباقات موسم 2026</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#141B29]">
              عروض حصرية لتأثيث منزلك بأعلى قيمة
            </h2>
            <p className="text-sm text-[#4A5568] mt-1.5">
              انسخ كود الخصم واستخدمه مباشرة في سلة المشتريات أو عند إتمام الطلب
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="inline-flex items-center gap-2 bg-[#141B29] text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs">
              <Clock className="w-4 h-4 text-[#FBBF24]" />
              <span>ينتهي العرض خلال:</span>
              <span className="font-mono text-sm text-[#FDE68A] tracking-wider" dir="ltr">
                {hours}:{minutes}:{seconds}
              </span>
            </div>

            <Link
              href="/offers"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F766E] hover:text-[#115E59] bg-white px-4 py-2.5 rounded-xl border border-[#E5DDD0] transition-colors"
            >
              <span>كل العروض</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* بطاقات الكوبونات الرئيسية */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* البطاقة الكبرى */}
          <div className="lg:col-span-7 rounded-3xl bg-linear-to-br from-[#141B29] via-[#1B263B] to-[#0D1B2A] text-white p-6 sm:p-8 relative overflow-hidden shadow-xl flex flex-col justify-between">
            <div
              aria-hidden="true"
              className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-[#C8922D]/20 blur-2xl"
            />

            <div className="relative space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8922D] text-[#141B29] text-xs font-black">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{PROMO_CARDS[0].badge}</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-black leading-snug">
                {PROMO_CARDS[0].title}
              </h3>

              <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
                {PROMO_CARDS[0].description}
              </p>
            </div>

            <div className="relative mt-8 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => handleCopy(PROMO_CARDS[0].code)}
                className="inline-flex items-center justify-between gap-3 bg-white/10 hover:bg-white/20 border border-dashed border-[#FBBF24] rounded-xl px-4 py-2.5 text-sm font-extrabold text-[#FDE68A] transition-colors cursor-pointer"
              >
                <span className="font-mono tracking-wider">{PROMO_CARDS[0].code}</span>
                {copiedCode === PROMO_CARDS[0].code ? (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
                    <Check className="w-4 h-4" /> تم النسخ
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-200">
                    <Copy className="w-4 h-4" /> نسخ الكود
                  </span>
                )}
              </button>

              <Link
                href={PROMO_CARDS[0].href}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#C8922D] hover:bg-[#B07E22] text-[#141B29] font-extrabold text-sm transition-colors"
              >
                <span>{PROMO_CARDS[0].ctaLabel}</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* العمود الثانوي: كود المشاريع + كود التوصيل */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex-1 rounded-3xl bg-white border border-[#E5DDD0] p-6 shadow-xs flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF6F4] text-[#0F766E] text-xs font-extrabold">
                    <Building2 className="w-3.5 h-3.5" />
                    {PROMO_CARDS[1].badge}
                  </span>
                  <span className="text-xs font-bold text-[#9A6F26]">
                    {PROMO_CARDS[1].highlight}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-[#141B29]">
                  {PROMO_CARDS[1].title}
                </h3>
                <p className="text-xs sm:text-sm text-[#4A5568] leading-relaxed">
                  {PROMO_CARDS[1].description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleCopy(PROMO_CARDS[1].code)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-dashed border-[#C8922D] text-xs font-extrabold text-[#141B29] hover:bg-[#FDF8EE] transition-colors cursor-pointer"
                >
                  <span className="font-mono">{PROMO_CARDS[1].code}</span>
                  {copiedCode === PROMO_CARDS[1].code ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#9A6F26]" />
                  )}
                </button>

                <Link
                  href={PROMO_CARDS[1].href}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#0F766E] hover:text-[#115E59]"
                >
                  <span>{PROMO_CARDS[1].ctaLabel}</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* شريط كود التوصيل والتركيب */}
            <div className="rounded-3xl bg-[#FDF8EE] border border-[#E5DDD0] p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold text-[#9A6F26]">
                  كود التوصيل والتركيب المجاني
                </p>
                <p className="text-sm sm:text-base font-black text-[#141B29] mt-0.5">
                  شحن وتركيب مجاني (توفير حتى 25,000 ر.ي) بكود{' '}
                  <span className="font-mono">HEAVY</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('HEAVY')}
                className="shrink-0 px-3.5 py-2 rounded-xl bg-white border border-[#D4C8B4] text-xs font-extrabold text-[#141B29] hover:border-[#C8922D] transition-colors cursor-pointer"
              >
                {copiedCode === 'HEAVY' ? 'تم النسخ ✓' : 'نسخ HEAVY'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
