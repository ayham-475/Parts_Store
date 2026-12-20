'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FileText,
  Printer,
  Send,
  ShieldCheck,
  Store,
  Truck,
} from 'lucide-react';
import {
  CompletePaymentBundle,
  PaymentCheckoutService,
} from '../services/paymentCheckout.service';
import { useToast } from '../../../Hooks/UseContext/useToast';

interface PaymentReceiptHubProps {
  initialBundle: CompletePaymentBundle;
}

const CHANNEL_TITLES: Record<string, string> = {
  jawali: 'محفظة جوالي (Jawali)',
  onecash: 'ون كاش (OneCash)',
  floosak: 'محفظة فلوسك (Floosak)',
  kuraimi_bank: 'بنك الكريمي الإسلامي',
  kuraimi_jawal: 'كريمي جوال (حاسب)',
  cash_on_delivery: 'الدفع عند الاستلام والتركيب',
  workshop_credit: 'آجل معتمد للشركات والمشاريع (B2B)',
};

export function PaymentReceiptHub({ initialBundle }: PaymentReceiptHubProps) {
  const [bundle, setBundle] = useState<CompletePaymentBundle>(initialBundle);
  const { toast } = useToast();

  const [receiptNumber, setReceiptNumber] = useState('');
  const [transferredAmount, setTransferredAmount] = useState(
    String(
      initialBundle.paymentRequest.remaining_amount_yer ||
        initialBundle.paymentRequest.amount_yer ||
        0
    )
  );
  const [payerPhone, setPayerPhone] = useState(
    initialBundle.customerOrder?.primary_phone || ''
  );
  const [senderName, setSenderName] = useState(
    initialBundle.customerOrder?.recipient_name || ''
  );
  const [submitting, setSubmitting] = useState(false);

  const pr = bundle.paymentRequest;
  const order = bundle.customerOrder;

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`تم نسخ ${label}`);
    } catch {
      toast.info(`${label}: ${text}`);
    }
  };

  const handleReceiptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const updated = await PaymentCheckoutService.submitPaymentReceipt({
        paymentRequestId: pr.id,
        customerOrderId: pr.customer_order_id,
        paymentChannel: pr.payment_channel,
        receiptNumber,
        transferredAmountYer: Number(transferredAmount),
        payerPhone,
        senderName,
      });
      if (updated) setBundle(updated);
      setReceiptNumber('');
      toast.success('تم إرسال سند السداد بنجاح وتحديث حالة طلب الدفع للمراجعة');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'يرجى التحقق من بيانات سند التحويل'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6" dir="rtl">
      {/* الترويسة */}
      <div className="bg-white rounded-3xl border border-[#E5DDD0] p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF6F4] text-[#0F766E] text-xs font-extrabold">
            <ShieldCheck className="w-4 h-4" />
            <span>بوابة الدفع الموثقة وسندات التحصيل</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#141B29]">
            فاتورة السداد رقم{' '}
            <span className="font-mono text-[#9A6F26]">{pr.request_number}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            مرتبطة بالطلب:{' '}
            <span className="font-mono font-bold text-[#141B29]">
              {pr.order_number}
            </span>{' '}
            • وسيلة السداد:{' '}
            <span className="font-bold text-[#141B29]">
              {CHANNEL_TITLES[pr.payment_channel] || pr.payment_channel}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D4C8B4] bg-[#FAF8F5] text-xs font-bold text-[#141B29] hover:border-[#C8922D] cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة الفاتورة</span>
          </button>
          <Link
            href="/client/orders"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#141B29] text-white text-xs font-bold hover:bg-[#1E293B]"
          >
            <Truck className="w-4 h-4 text-[#FBBF24]" />
            <span>طلباتي</span>
          </Link>
        </div>
      </div>

      {/* الملخص المالي */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5DDD0] p-5">
          <span className="text-xs font-bold text-[#64748B]">إجمالي الفاتورة</span>
          <p className="text-2xl font-black text-[#141B29] mt-1">
            {Number(pr.amount_yer || 0).toLocaleString('en-US')} ر.ي
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5DDD0] p-5">
          <span className="text-xs font-bold text-[#64748B]">المسدد المؤكد</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {Number(pr.paid_amount_yer || 0).toLocaleString('en-US')} ر.ي
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E5DDD0] p-5">
          <span className="text-xs font-bold text-[#64748B]">المتبقي للسداد</span>
          <p className="text-2xl font-black text-[#9A6F26] mt-1">
            {Number(pr.remaining_amount_yer || 0).toLocaleString('en-US')} ر.ي
          </p>
        </div>
      </div>

      {/* كود التحقق والمعلومات البنكية */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          {order && (
            <div className="bg-white rounded-3xl border border-[#E5DDD0] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-black text-[#141B29] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#C8922D]" />
                  تفاصيل التوصيل وكود الاستلام الآمن
                </h2>
                {order.pickup_verification_code && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        String(order.pickup_verification_code),
                        'رمز تأكيد الاستلام'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FDF8EE] border border-[#C8922D] text-xs font-black text-[#141B29] cursor-pointer"
                  >
                    <span>OTP: {order.pickup_verification_code}</span>
                    <Copy className="w-3.5 h-3.5 text-[#9A6F26]" />
                  </button>
                )}
              </div>

              <div className="space-y-2 text-xs text-[#4A5568]">
                <p>
                  <strong className="text-[#141B29]">المستلم:</strong>{' '}
                  {order.recipient_name} ({order.primary_phone})
                </p>
                <p>
                  <strong className="text-[#141B29]">العنوان:</strong>{' '}
                  {order.governorate} - {order.district}
                  {order.nearest_landmark ? ` (${order.nearest_landmark})` : ''}
                </p>
              </div>
            </div>
          )}

          {/* الشحنات الفرعية */}
          <div className="bg-white rounded-3xl border border-[#E5DDD0] p-6 space-y-3">
            <h2 className="text-base font-black text-[#141B29]">
              توزيع المبلغ على المعارض ({bundle.subOrders.length})
            </h2>
            {bundle.subOrders.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD0] text-xs"
              >
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-[#C8922D]" />
                  <span className="font-black text-[#141B29]">{sub.store_name}</span>
                </div>
                <span className="font-black text-[#0F766E]">
                  {(
                    Number(sub.sub_total_yer || 0) + Number(sub.shipping_fee_yer || 0)
                  ).toLocaleString('en-US')}{' '}
                  ر.ي
                </span>
              </div>
            ))}
          </div>

          {/* السندات المرفوعة سابقاً */}
          {bundle.receipts.length > 0 && (
            <div className="bg-white rounded-3xl border border-[#E5DDD0] p-6 space-y-3">
              <h2 className="text-base font-black text-[#141B29]">
                سجل الإشعارات وسندات السداد المرسلة
              </h2>
              {bundle.receipts.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-2xl bg-[#EEF6F4] border border-[#0F766E]/20 text-xs flex items-center justify-between"
                >
                  <div>
                    <p className="font-black text-[#141B29]">
                      سند رقم: <span className="font-mono">{rec.receipt_number}</span>
                    </p>
                    <p className="text-[#4A5568] mt-0.5">
                      المحوّل: {rec.sender_name} • المبلغ:{' '}
                      {Number(rec.transferred_amount_yer).toLocaleString('en-US')} ر.ي
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#0F766E] font-bold">
                    {rec.verification_status === 'verified' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> مؤكد
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5" /> قيد المراجعة
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* نموذج إرفاق سند سداد جديد */}
        <form
          onSubmit={handleReceiptSubmit}
          className="lg:col-span-6 bg-white rounded-3xl border border-[#E5DDD0] p-6 sm:p-7 space-y-4 h-fit shadow-xs"
        >
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#C8922D]" />
            <h2 className="text-lg font-black text-[#141B29]">
              تأكيد أو استكمال السداد بإرسال رقم السند
            </h2>
          </div>

          <p className="text-xs text-[#64748B] leading-relaxed">
            أدخل مرجع التحويل أو كود الدفع من تطبيق المحفظة أو بنك الكريمي لتوثيقه وتمرير طلبك لقسم التجهيز والتركيب.
          </p>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#4A5568]">
              رقم السند / مرجع العملية *
            </label>
            <input
              type="text"
              required
              dir="ltr"
              value={receiptNumber}
              onChange={(e) => setReceiptNumber(e.target.value)}
              placeholder="TRX-908812"
              className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-[#141B29] text-right focus:outline-none focus:border-[#C8922D]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#4A5568]">
              المبلغ المحوّل (ر.ي) *
            </label>
            <input
              type="number"
              required
              min={1}
              value={transferredAmount}
              onChange={(e) => setTransferredAmount(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#141B29] focus:outline-none focus:border-[#C8922D]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#4A5568]">
                اسم المحوّل الكامل *
              </label>
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#141B29] focus:outline-none focus:border-[#C8922D]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#4A5568]">
                رقم الجوال المرتبط بالمحفظة *
              </label>
              <input
                type="tel"
                required
                dir="ltr"
                value={payerPhone}
                onChange={(e) => setPayerPhone(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#141B29] text-right focus:outline-none focus:border-[#C8922D]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#141B29] hover:bg-[#1E293B] text-white text-sm font-black transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4 text-[#FBBF24]" />
            <span>{submitting ? 'جاري التوثيق...' : 'إرسال وتوثيق السند الآن'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
