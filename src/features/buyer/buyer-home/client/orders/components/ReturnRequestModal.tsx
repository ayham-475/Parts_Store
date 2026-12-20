'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BuyerOrderLineItem,
  BuyerReturnSubmission,
  BuyerVendorSubOrder,
} from '../buyerOrders.types';

interface ReturnRequestModalProps {
  context: {
    orderId: string;
    subOrder: BuyerVendorSubOrder;
    item: BuyerOrderLineItem;
  } | null;
  onClose: () => void;
  onSubmitReturn: (payload: BuyerReturnSubmission) => void;
}

export default function ReturnRequestModal({
  context,
  onClose,
  onSubmitReturn,
}: ReturnRequestModalProps) {
  const [returnQty, setReturnQty] = useState(1);
  const [reasonCode, setReasonCode] =
    useState<BuyerReturnSubmission['reasonCode']>('wrong_part_sent');
  const [sealIntact, setSealIntact] = useState(true);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!context) return;
    setReturnQty(1);
    setReasonCode(
      context.item.isFitmentVerified ? 'wrong_part_sent' : 'not_compatible_despite_vin'
    );
    setSealIntact(true);
    setNotes('');
  }, [context]);

  if (!context) return null;

  const { orderId, subOrder, item } = context;

  // تحديد المسؤولية بناءً على سياسة is_fitment_verified و security_seal_code
  const isPlatformOrSellerFault =
    reasonCode === 'wrong_part_sent' ||
    reasonCode === 'damaged_in_shipping' ||
    (reasonCode === 'not_compatible_despite_vin' && item.isFitmentVerified);

  const policyExplanation = !sealIntact
    ? 'تنبيه: تمزق أو فك الختم الأمني (security_seal_code) قد يؤدي إلى رفض طلب الإرجاع أو خصم قيمة الاستهلاك.'
    : isPlatformOrSellerFault
    ? 'بناءً على بيانات الطلب وتوثيق التوافق، في حال ثبوت الخطأ يتم رد كامل قيمة القطعة دون تحميلك رسوم الشحن العكسي.'
    : 'بما أن القطعة لم تُطلب عبر توثيق VIN أو كان السبب اختيارياً، قد تُخصم رسوم الشحن العكسي من مبلغ الاسترداد.';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitReturn({
      orderId,
      subOrderId: subOrder.id,
      itemId: item.id,
      returnQty,
      reasonCode,
      sealIntact,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto">
        <div className="flex items-center justify-between px-5 py-4 bg-[#0A1128] text-white">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-[#FDE047]" />
            <h3 className="text-base font-black">طلب إرجاع قطعة</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1 text-xs">
            <p className="font-black text-slate-900 text-sm">{item.partName}</p>
            <p className="text-slate-600 font-semibold">
              المتجر: {subOrder.storeName} •{' '}
              <span dir="ltr" className="font-mono">
                Seal: {item.securitySealCode}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                سبب الإرجاع
              </label>
              <select
                value={reasonCode}
                onChange={(e) =>
                  setReasonCode(
                    e.target.value as BuyerReturnSubmission['reasonCode']
                  )
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#0057FF]"
              >
                <option value="wrong_part_sent">القطعة المرسلة مختلفة عن المطلوب</option>
                <option value="damaged_in_shipping">وصول القطعة متضررة أو تالفة</option>
                <option value="not_compatible_despite_vin">
                  عدم التوافق مع السيارة
                </option>
                <option value="changed_mind_unsealed_check">
                  عدول عن الشراء / لم تعد مطلوبة
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                الكمية المراد إرجاعها (الحد {item.quantity})
              </label>
              <input
                type="number"
                min={1}
                max={item.quantity}
                value={returnQty}
                onChange={(e) =>
                  setReturnQty(
                    Math.min(item.quantity, Math.max(1, Number(e.target.value) || 1))
                  )
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-black text-slate-900 focus:outline-none focus:border-[#0057FF]"
              />
            </div>
          </div>

          {/* حالة الختم الأمني */}
          <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2">
            <p className="text-xs font-black text-slate-800">
              حالة الختم الأمني للقطعة ({item.securitySealCode})
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setSealIntact(true)}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-xl border transition cursor-pointer ${
                  sealIntact
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>الختم سليم وغير ممزق</span>
              </button>

              <button
                type="button"
                onClick={() => setSealIntact(false)}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-xl border transition cursor-pointer ${
                  !sealIntact
                    ? 'bg-rose-50 border-rose-500 text-rose-900'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>الختم ممزق أو مفتوح</span>
              </button>
            </div>
          </div>

          {/* توضيح سياسة الاسترداد */}
          <div
            className={`rounded-2xl p-3 text-xs font-semibold flex items-start gap-2 border ${
              !sealIntact
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : isPlatformOrSellerFault
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{policyExplanation}</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              تفاصيل إضافية (اختياري)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="اذكر أي ملاحظة توضيحية للمراجعة..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0057FF]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold px-4 py-2.5 transition cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black px-5 py-2.5 transition cursor-pointer"
            >
              تأكيد رفع طلب الإرجاع
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}