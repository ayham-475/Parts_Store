'use client';

import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  ShieldCheck,
  Store,
  Truck,
} from 'lucide-react';
import {
  BuyerOrderLineItem,
  BuyerSubOrderStatus,
  BuyerVendorSubOrder,
} from '../buyerOrders.types';

interface SubOrderShipmentCardProps {
  orderId: string;
  subOrder: BuyerVendorSubOrder;
  onConfirmSubOrderDelivery: (orderId: string, subOrderId: string) => void;
  onOpenReturnModal: (
    orderId: string,
    subOrder: BuyerVendorSubOrder,
    item: BuyerOrderLineItem
  ) => void;
}

const SUB_STATUS_META: Record<
  BuyerSubOrderStatus,
  { label: string; badgeClass: string }
> = {
  awaiting_payment: {
    label: 'بانتظار تأكيد الدفع',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  preparing: {
    label: 'قيد التجهيز والختم',
    badgeClass: 'bg-blue-50 text-[#0057FF] border-blue-200',
  },
  shipped: {
    label: 'تم الشحن في الطريق',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  delivered: {
    label: 'تم التسليم',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  cancelled: {
    label: 'ملغي',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export default function SubOrderShipmentCard({
  orderId,
  subOrder,
  onConfirmSubOrderDelivery,
  onOpenReturnModal,
}: SubOrderShipmentCardProps) {
  const [copiedTracking, setCopiedTracking] = useState(false);

  const statusMeta =
    SUB_STATUS_META[subOrder.vendorStatus] ?? SUB_STATUS_META.preparing;

  const handleCopyTracking = async () => {
    try {
      await navigator.clipboard.writeText(subOrder.trackingNumber);
      setCopiedTracking(true);
      setTimeout(() => setCopiedTracking(false), 1800);
    } catch {
      // تجاهل خطأ الحافظة
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
      {/* رأس الطرد الفرعي للمتجر */}
      <div className="px-4 py-3.5 bg-slate-50/90 border-b border-slate-200/70 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#0A1128] text-[#FDE047] flex items-center justify-center shrink-0">
            <Store className="w-4 h-4" />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-black text-slate-900">
                {subOrder.storeName}
              </h4>
              <span
                className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-black ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>
            <p className="text-[11px] font-semibold text-slate-500">
              {subOrder.storeCity} • {subOrder.estimatedDeliveryText}
            </p>
          </div>
        </div>

        {/* شركة الشحن ورقم البوليصة */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-700 font-bold bg-white border border-slate-200 px-2.5 py-1.5 rounded-xl">
            <Truck className="w-3.5 h-3.5 text-[#0057FF]" />
            <span>{subOrder.shippingProvider}</span>
          </span>

          <button
            type="button"
            onClick={handleCopyTracking}
            title="نسخ رقم البوليصة"
            className="inline-flex items-center gap-1.5 font-mono font-bold text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-xl transition cursor-pointer"
          >
            <span dir="ltr">{subOrder.trackingNumber}</span>
            {copiedTracking ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {subOrder.vendorStatus === 'shipped' && (
            <button
              type="button"
              onClick={() => onConfirmSubOrderDelivery(orderId, subOrder.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black px-3 py-1.5 transition cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>تأكيد استلام الشحنة</span>
            </button>
          )}
        </div>
      </div>

      {/* بنود الطرد الفرعي */}
      <div className="divide-y divide-slate-100 px-4">
        {subOrder.items.map((item) => {
          const lineTotal = item.unitPriceYer * item.quantity;
          const canRequestReturn =
            (subOrder.vendorStatus === 'delivered' ||
              subOrder.vendorStatus === 'shipped') &&
            !item.returnStatusLabel;

          return (
            <div
              key={item.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-black text-slate-900">
                    {item.partName}
                  </p>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-black">
                    الكمية: {item.quantity}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#0057FF] text-[11px] font-bold">
                    {item.partConditionLabel}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-500">
                  <span dir="ltr" className="font-mono">
                    OEM: {item.oemNumber}
                  </span>
                  <span>•</span>
                  <span dir="ltr" className="font-mono text-slate-700">
                    Seal: {item.securitySealCode}
                  </span>
                  <span>•</span>
                  <span>ضمان {item.warrantyDays} يوم</span>

                  {item.isFitmentVerified ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                      <ShieldCheck className="w-3 h-3" />
                      توافق VIN موثّق
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-bold">
                      اختيار مباشر بدون VIN
                    </span>
                  )}
                </div>

                {item.returnStatusLabel && (
                  <p className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 inline-block">
                    حالة المرتجع: {item.returnStatusLabel}
                  </p>
                )}
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                <p className="text-sm sm:text-base font-black text-slate-900">
                  {lineTotal.toLocaleString()}{' '}
                  <span className="text-xs font-bold text-slate-500">ر.ي</span>
                </p>

                {canRequestReturn && (
                  <button
                    type="button"
                    onClick={() => onOpenReturnModal(orderId, subOrder, item)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 text-slate-700 text-xs font-bold px-3 py-1.5 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>طلب إرجاع</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ملخص مالي للطرد الفرعي */}
      <div className="px-4 py-2.5 bg-slate-50/60 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600">
        <span>قيمة قطع المتجر: {subOrder.subTotalYer.toLocaleString()} ر.ي</span>
        <span>رسوم توصيل المتجر: {subOrder.shippingFeeYer.toLocaleString()} ر.ي</span>
        <span className="text-slate-900 font-black">
          إجمالي المتجر:{' '}
          {(subOrder.subTotalYer + subOrder.shippingFeeYer).toLocaleString()} ر.ي
        </span>
      </div>
    </div>
  );
}