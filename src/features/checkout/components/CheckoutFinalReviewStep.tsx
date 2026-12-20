'use client';

import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Edit3,
  Loader2,
  MapPin,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { EnrichedCartItemView } from '../../cart/services/cart.services';
import {
  YEMEN_GOVERNORATES,
  YEMEN_PAYMENT_CHANNELS,
} from '../data/yemenPaymentConfig';
import { BuyerMode, DeliveryFormState, PaymentFormState } from '../types';

interface CheckoutFinalReviewStepProps {
  buyerMode: BuyerMode;
  items: EnrichedCartItemView[];
  delivery: DeliveryFormState;
  payment: PaymentFormState;
  grandTotalYer: number;
  isSubmitting: boolean;
  onEditStep: (step: 1 | 2) => void;
  onConfirmOrder: () => void;
}

export const CheckoutFinalReviewStep = ({
  buyerMode,
  items,
  delivery,
  payment,
  grandTotalYer,
  isSubmitting,
  onEditStep,
  onConfirmOrder,
}: CheckoutFinalReviewStepProps) => {
  const govName =
    YEMEN_GOVERNORATES.find((g) => g.id === delivery.governorateId)?.nameAr ??
    '';
  const channelTitle =
    YEMEN_PAYMENT_CHANNELS.find((c) => c.id === payment.channel)?.title ??
    payment.channel;

  return (
    <section
      dir="rtl"
      className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-sm space-y-6 animate-in fade-in duration-200"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black shadow-md shadow-emerald-500/20">
            3
          </span>
          <div>
            <h2 className="text-[17px] sm:text-[19px] font-black text-[#0F172A]">
              المرحلة الثالثة: المراجعة النهائية وإصدار الفاتورة
            </h2>
            <p className="text-[12px] font-bold text-slate-500">
              راجع بيانات التوصيل ووسيلة السداد والقطع قبل تأكيد الطلب
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-block px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-black">
          الخطوة 3 من 3
        </span>
      </div>

      {/* بطاقتا ملخص العنوان والدفع مع أزرار تعديل سريعة */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-[#0057FF] flex items-center gap-1.5">
              <MapPin className="w-4 h-4" /> بيانات الاستلام والتوصيل
            </span>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="text-[11px] font-black text-slate-600 hover:text-[#0057FF] inline-flex items-center gap-1 cursor-pointer"
            >
              <Edit3 className="w-3 h-3" /> تعديل
            </button>
          </div>
          <p className="text-sm font-black text-slate-900">
            {delivery.recipientName}
          </p>
          <p className="text-xs font-bold text-slate-600" dir="ltr">
            {delivery.primaryPhone}
            {delivery.backupPhone ? ` / ${delivery.backupPhone}` : ''}
          </p>
          <p className="text-xs font-bold text-slate-700">
            {delivery.method === 'store_pickup'
              ? 'استلام مباشر من فرع المتجر المعتمد (مجاني)'
              : `${govName} - ${delivery.district} (${delivery.nearestLandmark})`}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-[#0057FF] flex items-center gap-1.5">
              <CreditCard className="w-4 h-4" /> وسيلة السداد المعتمدة
            </span>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="text-[11px] font-black text-slate-600 hover:text-[#0057FF] inline-flex items-center gap-1 cursor-pointer"
            >
              <Edit3 className="w-3 h-3" /> تعديل
            </button>
          </div>
          <p className="text-sm font-black text-slate-900">{channelTitle}</p>
          {payment.walletPurchaseCode && (
            <p className="text-xs font-mono font-bold text-slate-600">
              كود الشراء: {payment.walletPurchaseCode} ({payment.walletPhone})
            </p>
          )}
          {payment.transferReference && (
            <p className="text-xs font-mono font-bold text-slate-600">
              رقم السند البنكي: {payment.transferReference} — {payment.senderName}
            </p>
          )}
          <p className="text-xs font-black text-emerald-700">
            المبلغ المستحق الآن:{' '}
            {(payment.isSplitPayment
              ? payment.payNowAmountYer
              : grandTotalYer
            ).toLocaleString()}{' '}
            ر.ي
          </p>
        </div>
      </div>

      {/* قائمة القطع النهائية */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-black text-slate-700">
          القطع المعتمدة في الفاتورة ({items.length} بنود):
        </h3>
        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden">
          {items.map((item) => {
            const unit =
              buyerMode === 'b2b' && item.b2bUnitPriceYer
                ? item.b2bUnitPriceYer
                : item.currentUnitPriceYer;
            const isVerified =
              item.vehicle_config_id != null ||
              item.source_type === 'rfq_quote_item';

            return (
              <div
                key={item.id}
                className="p-3.5 bg-white flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-1">
                  <p className="font-black text-slate-900 text-[13.5px]">
                    {item.partName} × {item.quantity}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Store className="w-3.5 h-3.5 text-[#0057FF]" /> متجر #
                      {item.store_id}
                    </span>
                    <span>•</span>
                    <span dir="ltr" className="font-mono">
                      OEM: {item.oemNumber}
                    </span>
                    {isVerified && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-black">
                        <ShieldCheck className="w-3 h-3" /> توافق موثّق
                      </span>
                    )}
                  </div>
                </div>

                <span className="font-black text-slate-900 text-sm">
                  {(unit * item.quantity).toLocaleString()} ر.ي
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* أزرار الإجراء النهائي */}
      <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => onEditStep(2)}
          className="w-full sm:w-auto h-12 px-5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>السابق: وسيلة الدفع</span>
        </button>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={onConfirmOrder}
          className="w-full sm:w-auto h-13 px-8 rounded-2xl bg-gradient-to-l from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-black text-sm sm:text-[15px] inline-flex items-center justify-center gap-2 shadow-xl shadow-orange-500/25 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>جاري إصدار الفاتورة وتوجيه المتاجر...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
              <span>تأكيد الطلب وإصدار الفاتورة الآن</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
};