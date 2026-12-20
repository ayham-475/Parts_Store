'use client';

import React from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Store,
  Truck,
  User,
  Wrench,
} from 'lucide-react';
import {
  DELIVERY_PERIOD_PRESETS,
  OrderDraftDetails,
  YEMEN_GOVERNORATES,
} from '../types';

interface OrderDetailsSummaryCardProps {
  isWorkshop: boolean;
  selectedUnitsCount: number;
  storesCount: number;
  storeName: string;
  subTotalYer: number;
  b2bSavingsYer: number;
  shippingFeeYer: number;
  vatAmountYer: number;
  grandTotalYer: number;
  orderDraft: OrderDraftDetails;
  onOpenPaymentModal: () => void;
}

export const OrderDetailsSummaryCard = ({
  isWorkshop,
  selectedUnitsCount,
  storesCount,
  storeName,
  subTotalYer,
  b2bSavingsYer,
  shippingFeeYer,
  vatAmountYer,
  grandTotalYer,
  orderDraft,
  onOpenPaymentModal,
}: OrderDetailsSummaryCardProps) => {
  const govName =
    YEMEN_GOVERNORATES.find((g) => g.id === orderDraft.governorateId)?.nameAr ??
    'أمانة العاصمة (صنعاء)';

  const periodTitle =
    DELIVERY_PERIOD_PRESETS.find((p) => p.id === orderDraft.deliveryWindow)
      ?.title ?? 'فترة محددة';

  const deliveryLabel =
    orderDraft.deliveryMethod === 'store_pickup'
      ? 'استلام من المتجر'
      : orderDraft.deliveryMethod === 'intercity_cargo'
      ? 'شحن للمحافظات'
      : 'مندوب داخل المدينة';

  return (
    <aside
      dir="rtl"
      className="bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-900/5 overflow-hidden sticky top-24"
    >
      <div className="bg-[#0A1128] text-white px-5 py-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[15.5px] font-black">تفاصيل الطلب المُنشأ</h2>
          <p className="text-[11px] font-bold text-slate-300 mt-0.5">
            {selectedUnitsCount} قطع محددة من {storesCount} متاجر
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-xl bg-white/10 text-[#FDE047] text-[11px] font-black shrink-0">
          {isWorkshop ? 'فاتورة ورشة B2B' : 'فاتورة واحدة'}
        </span>
      </div>

      <div className="p-5 space-y-4">
        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200/70">
            <span className="font-black text-slate-900">ملخص بيانات الاستلام</span>
            <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10.5px] font-bold text-[#0057FF]">
              {deliveryLabel}
            </span>
          </div>

          <div className="space-y-2 text-slate-700">
            <div className="flex items-start gap-2">
              {isWorkshop ? (
                <Wrench className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              ) : (
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              )}
              <div>
                <span className="font-bold text-slate-900 block">
                  {orderDraft.recipientName.trim() || (
                    <span className="text-slate-400 font-medium">
                      بانتظار إدخال الاسم...
                    </span>
                  )}
                </span>
                {isWorkshop && orderDraft.workshopReceiverName.trim() && (
                  <span className="text-[11px] text-slate-500">
                    المستلم بالورشة: {orderDraft.workshopReceiverName}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span dir="ltr" className="font-mono font-bold text-slate-900">
                {orderDraft.primaryPhone.trim() || '—'}
                {orderDraft.backupPhone ? ` / ${orderDraft.backupPhone}` : ''}
              </span>
            </div>

            <div className="flex items-start gap-2">
              {orderDraft.deliveryMethod === 'store_pickup' ? (
                <Store className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              ) : orderDraft.deliveryMethod === 'intercity_cargo' ? (
                <Package className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              ) : (
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              )}

              <span className="leading-relaxed">
                {orderDraft.deliveryMethod === 'store_pickup' ? (
                  orderDraft.isDelegatePickup && orderDraft.delegateName ? (
                    <>
                      استلام من المتجر • المفوّض:{' '}
                      <strong>{orderDraft.delegateName}</strong>
                    </>
                  ) : (
                    'استلام مباشر من فرع المتجر (مجاني)'
                  )
                ) : (
                  <>
                    <strong>{govName}</strong> — {orderDraft.district}
                    {orderDraft.nearestLandmark
                      ? ` (${orderDraft.nearestLandmark})`
                      : ''}
                  </>
                )}
              </span>
            </div>

            {orderDraft.deliveryMethod === 'city_courier' &&
              orderDraft.savedCoords && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>تم حفظ إحداثيات GPS للمندوب</span>
                </div>
              )}

            {orderDraft.deliveryMethod === 'city_courier' && (
              <div className="flex items-center gap-2 text-[11px] text-slate-600 font-semibold">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {periodTitle}: من{' '}
                  <strong dir="ltr" className="font-mono text-slate-900">
                    {orderDraft.deliveryFromTime}
                  </strong>{' '}
                  إلى{' '}
                  <strong dir="ltr" className="font-mono text-slate-900">
                    {orderDraft.deliveryToTime}
                  </strong>
                </span>
              </div>
            )}

            {orderDraft.deliveryMethod === 'intercity_cargo' && (
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{orderDraft.cargoCompany}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
          <span className="font-bold text-slate-700 truncate">• {storeName}</span>
          <span className="font-black text-emerald-600 shrink-0">
            {shippingFeeYer === 0
              ? 'شحن مجاني'
              : `${shippingFeeYer.toLocaleString()} ر.ي`}
          </span>
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
          <div className="flex justify-between">
            <span className="font-bold text-slate-500">المجموع الفرعي</span>
            <span className="font-black text-slate-900">
              {subTotalYer.toLocaleString()} ر.ي
            </span>
          </div>

          {isWorkshop && b2bSavingsYer > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span className="font-bold">توفير أسعار الورش (B2B)</span>
              <span className="font-black">
                -{b2bSavingsYer.toLocaleString()} ر.ي
              </span>
            </div>
          )}

          <div className="flex justify-between">
            <span className="font-bold text-slate-500">رسوم التوصيل</span>
            <span
              className={`font-black ${
                shippingFeeYer === 0 ? 'text-emerald-600' : 'text-slate-900'
              }`}
            >
              {shippingFeeYer === 0
                ? 'مجاني'
                : `${shippingFeeYer.toLocaleString()} ر.ي`}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="font-bold text-slate-500">
              ضريبة القيمة المضافة (5%)
            </span>
            <span className="font-black text-slate-900">
              {vatAmountYer.toLocaleString()} ر.ي
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex items-center justify-between">
          <div>
            <span className="block text-xs font-black text-slate-800">
              الإجمالي المستحق
            </span>
            <span className="text-[10.5px] font-bold text-slate-400">
              شامل الضريبة والتوصيل
            </span>
          </div>
          <div className="text-left">
            <span className="text-[22px] font-black text-slate-900">
              {grandTotalYer.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-slate-500 mr-1">ر.ي</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenPaymentModal}
          className="w-full h-12 rounded-2xl bg-[#0057FF] hover:bg-blue-700 text-white text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 active:scale-[0.99] transition-all cursor-pointer"
        >
          <CreditCard className="w-4 h-4" />
          <span>ادفع الآن ({grandTotalYer.toLocaleString()} ر.ي)</span>
        </button>

        <div className="flex items-center justify-center gap-4 pt-1 text-[11px] font-bold text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-emerald-600" /> دفع محمي بالضمان
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> ضمان التوافق
          </span>
        </div>
      </div>
    </aside>
  );
};