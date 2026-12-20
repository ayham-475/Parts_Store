'use client';

import React, { useState } from 'react';
import {
  Tag,
  Lock,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ChevronUp,
  ChevronDown,
  Clock,
} from 'lucide-react';
import { BuyerMode } from '../types';

interface StoreShippingSummary {
  storeId: string;
  storeName: string;
  subTotal: number;
  shippingFee: number;
}

interface CartOrderSummaryProps {
  selectedCount: number;
  buyerMode: BuyerMode;
  subTotal: number;
  b2bSavings: number;
  shippingTotal: number;
  storeBreakdowns: StoreShippingSummary[];
  onProceedCheckout: () => void;
}

export const CartOrderSummary = ({
  selectedCount,
  buyerMode,
  subTotal,
  b2bSavings,
  shippingTotal,
  storeBreakdowns,
  onProceedCheckout,
}: CartOrderSummaryProps) => {
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState('');
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);

  const discountAmount = appliedCoupon ? Math.round(subTotal * 0.05) : 0;
  const taxableBase = Math.max(0, subTotal - discountAmount);
  const vatAmount = Math.round(taxableBase * 0.05); // ضريبة 5%
  const grandTotal = taxableBase + vatAmount + shippingTotal;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = couponCode.trim().toUpperCase();
    if (!clean) return;
    // تفاعل واجهة تجريبي (سيُربط لاحقاً بمنطق الكوبونات)
    if (clean === 'GHYAR5' || clean === 'VIP') {
      setAppliedCoupon(clean);
      setCouponError('');
    } else {
      setAppliedCoupon(null);
      setCouponError('جرّب الكود GHYAR5 لمعاينة الخصم التفاعلي');
    }
  };

  return (
    <>
      {/* 1. البطاقة الجانبية الثابتة (تظهر كاملة في الحاسوب والتابلت) */}
      <aside className="bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-900/5 overflow-hidden sticky top-24">
        <div className="bg-[#0A1128] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-[15.5px] font-black">ملخص الطلب الموحد</h2>
            <p className="text-[11px] font-bold text-slate-300 mt-0.5">
              {selectedCount} قطع محددة للدفع من {storeBreakdowns.length} متاجر
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-white/10 text-[#FDE047] text-[11px] font-black">
            فاتورة واحدة
          </span>
        </div>

        <div className="p-5 space-y-4">
          {/* حقل كوبون الخصم التفاعلي */}
          <form onSubmit={handleApplyCoupon} className="space-y-1.5">
            <label className="text-[11.5px] font-extrabold text-slate-700 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#0057FF]" />
              <span>هل لديك كود خصم أو قسيمة ورشة؟</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="GHYAR5"
                className="flex-1 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0057FF] outline-none text-[12.5px] font-black text-slate-800 uppercase placeholder:text-slate-400"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-xl bg-[#0A1128] hover:bg-[#0057FF] text-white text-[12px] font-black transition-colors cursor-pointer shrink-0"
              >
                تطبيق
              </button>
            </div>

            {appliedCoupon && (
              <div className="flex items-center justify-between text-[11px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  تم تطبيق كود ({appliedCoupon}) بنجاح (-5%)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setCouponCode('');
                  }}
                  className="text-slate-500 hover:text-rose-600 cursor-pointer"
                >
                  إزالة
                </button>
              </div>
            )}

            {couponError && (
              <p className="text-[11px] font-bold text-amber-700">{couponError}</p>
            )}
          </form>

          {/* تفاصيل الطلبات الفرعية حسب المتجر */}
          {storeBreakdowns.length > 0 && (
            <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 space-y-2">
              <p className="text-[11px] font-black text-slate-500">
                توزيع الشحنات الفرعية:
              </p>
              {storeBreakdowns.map((sb) => (
                <div
                  key={sb.storeId}
                  className="flex items-center justify-between text-[11.5px] font-bold"
                >
                  <span className="text-slate-700 truncate pl-2">
                    • {sb.storeName}
                  </span>
                  <span className="text-slate-900 font-black shrink-0">
                    {sb.shippingFee === 0
                      ? 'شحن مجاني'
                      : `+${sb.shippingFee.toLocaleString()} ر.ي`}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* الأرقام المالية التفصيلية */}
          <div className="space-y-2.5 text-[13px] pt-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-500">المجموع الفرعي</span>
              <span className="font-black text-slate-800">
                {subTotal.toLocaleString()} ر.ي
              </span>
            </div>

            {buyerMode === 'b2b' && b2bSavings > 0 && (
              <div className="flex items-center justify-between text-emerald-700 bg-emerald-50/70 px-2.5 py-1.5 rounded-xl border border-emerald-100">
                <span className="font-extrabold text-[12px] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  توفير أسعار الورش (B2B)
                </span>
                <span className="font-black">
                  -{b2bSavings.toLocaleString()} ر.ي
                </span>
              </div>
            )}

            {discountAmount > 0 && (
              <div className="flex items-center justify-between text-emerald-600">
                <span className="font-bold">خصم الكوبون</span>
                <span className="font-black">
                  -{discountAmount.toLocaleString()} ر.ي
                </span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-500">
                رسوم التوصيل الإجمالية
              </span>
              <span
                className={`font-black ${
                  shippingTotal === 0 && selectedCount > 0
                    ? 'text-emerald-600'
                    : 'text-slate-800'
                }`}
              >
                {selectedCount === 0
                  ? '0 ر.ي'
                  : shippingTotal === 0
                  ? 'مجاني'
                  : `${shippingTotal.toLocaleString()} ر.ي`}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-500">
                ضريبة القيمة المضافة (5%)
              </span>
              <span className="font-black text-slate-800">
                {vatAmount.toLocaleString()} ر.ي
              </span>
            </div>
          </div>

          {/* صندوق الإجمالي النهائي */}
          <div className="bg-gradient-to-l from-orange-50 to-amber-50/70 border border-orange-200/80 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="block text-[12px] font-extrabold text-slate-600">
                الإجمالي المستحق
              </span>
              <span className="text-[10.5px] font-bold text-slate-400">
                شامل الضريبة والتوصيل
              </span>
            </div>
            <div className="text-left">
              <span className="text-[22px] font-black text-[#0F172A] tracking-tight">
                {grandTotal.toLocaleString()}
              </span>
              <span className="text-xs font-extrabold text-slate-600 mr-1">
                ر.ي
              </span>
            </div>
          </div>

          {/* زر إتمام الطلب الرئيسي */}
          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={onProceedCheckout}
            className="w-full h-13 rounded-2xl bg-gradient-to-l from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[15px] font-black flex items-center justify-center gap-2 shadow-xl shadow-orange-500/25 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span>إتمام الطلب وحجز القطع</span>
            <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* شارة الثقة والحجز الذري (15 دقيقة) */}
          <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/70 space-y-2 text-[11px] font-bold text-slate-600">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-[#0057FF] shrink-0 mt-0.5" />
              <span>
                بمجرد المتابعة، يتم <strong className="text-slate-900">حجز القطع حصرياً لك لمدة 15 دقيقة</strong> لضمان عدم نفادها أثناء الدفع.
              </span>
            </div>
            <div className="flex items-center gap-4 pt-1 border-t border-slate-200/60 text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-emerald-600" /> دفع آمن ومشفّر
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> ضمان التوافق
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. شريط الدفع السفلي العائم للهواتف (< 1024px) */}
      <div
        dir="rtl"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 shadow-[0_-10px_30px_rgba(10,17,40,0.12)] px-4 py-3"
      >
        {mobileDetailsOpen && (
          <div className="mb-3 pb-3 border-b border-slate-100 space-y-1.5 text-[12px] font-bold animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div className="flex justify-between text-slate-600">
              <span>المجموع الفرعي ({selectedCount} قطع)</span>
              <span>{subTotal.toLocaleString()} ر.ي</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>التوصيل</span>
              <span>
                {shippingTotal === 0 ? 'مجاني' : `${shippingTotal.toLocaleString()} ر.ي`}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>الضريبة (5%)</span>
              <span>{vatAmount.toLocaleString()} ر.ي</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileDetailsOpen((p) => !p)}
            className="text-right cursor-pointer"
          >
            <span className="text-[10.5px] font-bold text-slate-500 flex items-center gap-1">
              <span>الإجمالي ({selectedCount} قطع)</span>
              {mobileDetailsOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </span>
            <span className="text-[18px] font-black text-[#0F172A]">
              {grandTotal.toLocaleString()}{' '}
              <span className="text-[11px] font-bold text-slate-500">ر.ي</span>
            </span>
          </button>

          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={onProceedCheckout}
            className="flex-1 max-w-[220px] h-12 rounded-xl bg-gradient-to-l from-[#F97316] to-[#EA580C] text-white text-[13.5px] font-black flex items-center justify-center gap-1.5 shadow-lg shadow-orange-500/25 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-45"
          >
            <span>إتمام الطلب</span>
            <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </>
  );
};