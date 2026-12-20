'use client';

import React from 'react';
import {
  Calendar,
  CreditCard,
  KeyRound,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import {
  BuyerOrderLineItem,
  BuyerUnifiedOrder,
  BuyerVendorSubOrder,
} from '../buyerOrders.types';
import SubOrderShipmentCard from './SubOrderShipmentCard';

interface UnifiedOrderCardProps {
  order: BuyerUnifiedOrder;
  onConfirmSubOrderDelivery: (orderId: string, subOrderId: string) => void;
  onOpenReturnModal: (
    orderId: string,
    subOrder: BuyerVendorSubOrder,
    item: BuyerOrderLineItem
  ) => void;
}

export default function UnifiedOrderCard({
  order,
  onConfirmSubOrderDelivery,
  onOpenReturnModal,
}: UnifiedOrderCardProps) {
  const formattedDate = new Date(order.createdAt).toLocaleDateString('ar-YE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <article className="rounded-3xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
      {/* ترويسة الطلب الموحد */}
      <div className="bg-slate-50 border-b border-slate-200/80 px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              dir="ltr"
              className="font-mono text-sm font-black text-[#0A1128] bg-white border border-slate-200 px-3 py-1 rounded-xl"
            >
              {order.orderNumber}
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {formattedDate}
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black">
              <KeyRound className="w-3.5 h-3.5 text-amber-600" />
              رمز الاستلام: {order.pickupVerificationCode}
            </span>

            {order.checkoutType === 'rfq_award' && (
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 text-[11px] font-black">
                ترسية عرض تسعير RFQ
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1">
              <CreditCard className="w-3.5 h-3.5 text-slate-400" />
              {order.paymentMethodLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              {order.paymentStatusLabel}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {order.deliveryAddressSummary}
            </span>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-200/70 shrink-0">
          <span className="text-xs font-bold text-slate-500">
            الإجمالي الموحد ({order.subOrders.length}{' '}
            {order.subOrders.length === 1 ? 'متجر' : 'متاجر'})
          </span>
          <p className="text-xl font-black text-[#0A1128]">
            {order.grandTotalYer.toLocaleString()}{' '}
            <span className="text-xs font-bold text-slate-500">ر.ي</span>
          </p>
        </div>
      </div>

      {/* الطرود الفرعية التابعة لهذا الطلب */}
      <div className="p-5 space-y-4">
        {order.subOrders.map((sub) => (
          <SubOrderShipmentCard
            key={sub.id}
            orderId={order.id}
            subOrder={sub}
            onConfirmSubOrderDelivery={onConfirmSubOrderDelivery}
            onOpenReturnModal={onOpenReturnModal}
          />
        ))}
      </div>
    </article>
  );
}