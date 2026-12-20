'use client';

import React, { useEffect, useState } from 'react';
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
import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import { sanitizeText } from '../../../lib/security/sanitize';

interface StoreShippingSummary {
  storeId: string;
  storeName: string;
  subTotal: number;
  shippingFee: number;
}

interface CouponRecord {
  id: string;
  code: string;
  title: string;
  type: 'percent' | 'fixed' | 'free_shipping';
  value: number;
  min_order_yer: number;
  max_discount_yer: number;
  is_active: boolean;
  expires_at: string;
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
  const [appliedCoupon, setAppliedCoupon] = useState<CouponRecord | null>(null);
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('riwaq_applied_coupon_json');
      if (saved) {
        const parsed = JSON.parse(saved) as CouponRecord;
        if (parsed?.code) {
          setAppliedCoupon(parsed);
          setCouponCode(parsed.code);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const effectiveShipping =
    appliedCoupon?.type === 'free_shipping' && subTotal >= appliedCoupon.min_order_yer
      ? 0
      : shippingTotal;

  let discountAmount = 0;
  if (appliedCoupon && subTotal >= appliedCoupon.min_order_yer) {
    if (appliedCoupon.type === 'percent') {
      const raw = Math.round((subTotal * appliedCoupon.value) / 100);
      discountAmount = Math.min(raw, appliedCoupon.max_discount_yer || raw);
    } else if (appliedCoupon.type === 'fixed') {
      discountAmount = Math.min(appliedCoupon.value, subTotal);
    } else if (appliedCoupon.type === 'free_shipping') {
      discountAmount = Math.min(shippingTotal, appliedCoupon.max_discount_yer || shippingTotal);
    }
  }

  const shippingAfterCoupon =
    appliedCoupon?.type === 'free_shipping' && subTotal >= appliedCoupon.min_order_yer
      ? 0
      : shippingTotal;
  const numericDiscount =
    appliedCoupon?.type === 'free_shipping' ? 0 : discountAmount;

  const taxableBase = Math.max(0, subTotal - numericDiscount);
  const vatAmount = Math.round(taxableBase * 0.05);
  const grandTotal = taxableBase + vatAmount + shippingAfterCoupon;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeText(couponCode).toUpperCase();
    if (!clean) return;

    setValidatingCoupon(true);
    setCouponError('');
    try {
      const list = await apiRequest<CouponRecord[]>(
        `${API_ENDPOINTS.coupons}?code=${encodeURIComponent(clean)}`,
        { method: 'GET' }
      );
      const match = (Array.isArray(list) ? list : []).find(
        (c) => c.code.toUpperCase() === clean && c.is_active
      );

      if (!match) {
        setAppliedCoupon(null);
        sessionStorage.removeItem('riwaq_applied_coupon_json');
        setCouponError('كود الخصم غير صالح. جرب RIWAQ15 أو HEAVY أو VIP20');
        return;
      }

      if (match.expires_at && new Date(match.expires_at).getTime() < Date.now()) {
        setAppliedCoupon(null);
        sessionStorage.removeItem('riwaq_applied_coupon_json');
        setCouponError('عذراً، انتهت صلاحية هذا الكوبون.');
        return;
      }

      if (subTotal < match.min_order_yer) {
        setAppliedCoupon(null);
        sessionStorage.removeItem('riwaq_applied_coupon_json');
        setCouponError(
          `يتطلب هذا الكود حدًا أدنى للمشتريات يبلغ ${match.min_order_yer.toLocaleString('en-US')} ر.ي`
        );
        return;
      }

      setAppliedCoupon(match);
      sessionStorage.setItem('riwaq_applied_coupon_json', JSON.stringify(match));
    } catch {
      setCouponError('تعذر التحقق من الكوبون، يرجى التأكد من اتصال خادم البيانات');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
    try {
      sessionStorage.removeItem('riwaq_applied_coupon_json');
    } catch {
      // ignore
    }
  };

  return (
    <>
      <aside className="bg-white rounded-3xl border border-[#E5DDD0] shadow-lg shadow-slate-900/5 overflow-hidden sticky top-24">
        <div className="bg-[#141B29] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-[15.5px] font-black">ملخص الطلب الموحد</h2>
            <p className="text-[11px] font-bold text-slate-300 mt-0.5">
              {selectedCount} قطع محددة للدفع من {storeBreakdowns.length} معارض
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-white/10 text-[#FDE68A] text-[11px] font-black">
            فاتورة واحدة
          </span>
        </div>

        <div className="p-5 space-y-4">
          {/* حقل كوبون الخصم المرتبط بـ db.json */}
          <form onSubmit={handleApplyCoupon} className="space-y-1.5">
            <label className="text-[11.5px] font-extrabold text-slate-700 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#C8922D]" />
              <span>هل لديك كود خصم؟ (RIWAQ15 / HEAVY / VIP20)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="RIWAQ15"
                className="flex-1 h-10 px-3 rounded-xl border border-[#E5DDD0] bg-[#FAF8F5] focus:bg-white focus:border-[#C8922D] outline-none text-[12.5px] font-black text-slate-800 uppercase placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={validatingCoupon}
                className="h-10 px-4 rounded-xl bg-[#141B29] hover:bg-[#1E293B] text-white text-[12px] font-black transition-colors cursor-pointer shrink-0"
              >
                {validatingCoupon ? 'فحص...' : 'تطبيق'}
              </button>
            </div>

            {appliedCoupon && (
              <div className="flex items-center justify-between text-[11px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {appliedCoupon.code}: {appliedCoupon.title}
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-slate-500 hover:text-rose-600 cursor-pointer"
                >
                  إزالة
                </button>
              </div>
            )}

            {couponError && (
              <p className="text-[11px] font-bold text-rose-600">{couponError}</p>
            )}
          </form>

          {storeBreakdowns.length > 0 && (
            <div className="bg-[#FAF8F5] rounded-2xl p-3.5 border border-[#E5DDD0] space-y-2">
              <p className="text-[11px] font-black text-slate-500">
                توزيع شحنات المعارض:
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
                    {sb.shippingFee === 0 ||
                    (appliedCoupon?.type === 'free_shipping' &&
                      subTotal >= appliedCoupon.min_order_yer)
                      ? 'توصيل مجاني'
                      : `+${sb.shippingFee.toLocaleString('en-US')} ر.ي`}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2.5 text-[13px] pt-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-500">المجموع الفرعي</span>
              <span className="font-black text-slate-800">
                {subTotal.toLocaleString('en-US')} ر.ي
              </span>
            </div>

            {buyerMode === 'b2b' && b2bSavings > 0 && (
              <div className="flex items-center justify-between text-emerald-700 bg-emerald-50/70 px-2.5 py-1.5 rounded-xl border border-emerald-100">
                <span className="font-extrabold text-[12px] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  توفير أسعار المشاريع (B2B)
                </span>
                <span className="font-black">
                  -{b2bSavings.toLocaleString('en-US')} ر.ي
                </span>
              </div>
            )}

            {numericDiscount > 0 && (
              <div className="flex items-center justify-between text-emerald-600">
                <span className="font-bold">خصم الكوبون ({appliedCoupon?.code})</span>
                <span className="font-black">
                  -{numericDiscount.toLocaleString('en-US')} ر.ي
                </span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-500">
                التوصيل والتركيب الإجمالي
              </span>
              <span
                className={`font-black ${
                  effectiveShipping === 0 && selectedCount > 0
                    ? 'text-emerald-600'
                    : 'text-slate-800'
                }`}
              >
                {selectedCount === 0
                  ? '0 ر.ي'
                  : effectiveShipping === 0
                  ? 'مجاني'
                  : `${effectiveShipping.toLocaleString('en-US')} ر.ي`}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-500">ضريبة القيمة المضافة (5%)</span>
              <span className="font-black text-slate-800">
                {vatAmount.toLocaleString('en-US')} ر.ي
              </span>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[15px] font-black text-[#141B29]">
                الإجمالي المستحق
              </span>
              <span className="text-xl font-black text-[#0F766E]">
                {grandTotal.toLocaleString('en-US')}{' '}
                <span className="text-xs font-bold">ر.ي</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={onProceedCheckout}
            className="w-full h-12 rounded-2xl bg-[#141B29] hover:bg-[#1E293B] disabled:opacity-50 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
          >
            <Lock className="w-4 h-4 text-[#FBBF24]" />
            <span>إتمام الطلب والانتقال للدفع</span>
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pt-1">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E]" />
              ضمان مالي حتى التركيب
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#C8922D]" />
              حجز لمدة 15 دقيقة
            </span>
          </div>
        </div>
      </aside>

      {/* شريط إجمالي الجوال الثابت */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E5DDD0] shadow-2xl px-4 py-3">
        {mobileDetailsOpen && (
          <div className="pb-3 mb-2 border-b border-slate-100 text-xs space-y-1">
            <div className="flex justify-between">
              <span>المجموع الفرعي:</span>
              <span className="font-bold">{subTotal.toLocaleString('en-US')} ر.ي</span>
            </div>
            <div className="flex justify-between">
              <span>التوصيل والتركيب:</span>
              <span className="font-bold">
                {effectiveShipping === 0 ? 'مجاني' : `${effectiveShipping.toLocaleString('en-US')} ر.ي`}
              </span>
            </div>
          </div>
        )}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileDetailsOpen((v) => !v)}
            className="text-right cursor-pointer"
          >
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              الإجمالي ({selectedCount})
              {mobileDetailsOpen ? (
                <ChevronDown className="w-3 h-3" />
              ) : (
                <ChevronUp className="w-3 h-3" />
              )}
            </span>
            <span className="text-base font-black text-[#141B29]">
              {grandTotal.toLocaleString('en-US')} ر.ي
            </span>
          </button>

          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={onProceedCheckout}
            className="flex-1 h-11 rounded-xl bg-[#141B29] text-white font-black text-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <span>إتمام الطلب</span>
            <ArrowLeft className="w-4 h-4 text-[#FBBF24]" />
          </button>
        </div>
      </div>
    </>
  );
};
