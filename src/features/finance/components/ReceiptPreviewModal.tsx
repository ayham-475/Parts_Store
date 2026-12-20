'use client';

import React from 'react';
import { X, Printer, ShieldCheck } from 'lucide-react';
import { WalletLedgerTransaction } from '../types';

interface ReceiptPreviewModalProps {
  entry: WalletLedgerTransaction | null;
  storeName?: string;
  onClose: () => void;
}

const TX_TYPE_LABELS: Record<string, string> = {
  escrow_release: 'تحرير صافي مبيعات من الضمان',
  order_escrow_in: 'إيداع مبيعات في الضمان المعلق',
  payout_lock: 'حجز رصيد لطلب سحب أرباح',
  payout_completed: 'صرف حوالة سحب أرباح',
  commission_deduction: 'خصم عمولة المنصة',
  return_deduction: 'خصم تسوية مرتجع',
  cancellation_compensation: 'تعويض إلغاء وتجهيز طلب',
};

function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('ar-YE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ReceiptPreviewModal = ({
  entry,
  storeName,
  onClose,
}: ReceiptPreviewModalProps) => {
  if (!entry) return null;

  const isIncoming = entry.flow_direction === 'CREDIT';
  const amount = Number(entry.amount_yer ?? 0);
  const balanceAfter = Number(entry.balance_after_trx ?? 0);
  const isOrderRelease = entry.transaction_type === 'escrow_release';

  const grossOrderAmount = isOrderRelease ? Math.round(amount / 0.95) : amount;
  const platformCommission = isOrderRelease
    ? Math.max(0, grossOrderAmount - amount)
    : 0;

  const displayTrxNumber = entry.trx_number || `#${entry.id}`;
  const referenceLabel =
    entry.reference_type === 'sub_order'
      ? `Sub-Order #${entry.reference_id}`
      : entry.reference_type === 'payout_request'
      ? `Payout #${entry.reference_id}`
      : `#${entry.reference_id ?? '—'}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#071739]/70 backdrop-blur-[2px] animate-in fade-in duration-200"
      />

      <div
        dir="rtl"
        className="relative z-10 w-full max-w-[540px] bg-white rounded-[24px] shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* الهيدر الداكن */}
        <div className="bg-[#071739] text-white p-5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#34D399]" />
              <h3 className="text-[16px] font-black">
                معاينة وطباعة سند القيد المحاسبي الموثق
              </h3>
            </div>
            <p className="text-[11.5px] font-bold text-sky-300 mt-1" dir="ltr">
              {displayTrxNumber} • {referenceLabel} • Wallet #{entry.wallet_id}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto no-scrollbar">
          {/* بطاقة السند المحاسبي */}
          <div className="bg-[#F8FAFC] border-2 border-dashed border-blue-300 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D1FAE5] text-[#059669] text-[11px] font-black">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>قيد دفتر أستاذ موثق</span>
              </span>
              {storeName && (
                <span className="text-[11.5px] font-black text-slate-600">
                  {storeName}
                </span>
              )}
            </div>

            <h4 className="text-[15px] font-black text-[#0F172A] text-center pt-1">
              {TX_TYPE_LABELS[entry.transaction_type] ?? entry.description}
            </h4>

            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5 text-[12px] text-right shadow-2xs">
              <div className="flex justify-between">
                <span className="font-bold text-slate-500">رقم القيد المحاسبي:</span>
                <span className="font-black text-[#0057FF]" dir="ltr">
                  {displayTrxNumber}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="font-bold text-slate-500">قناة التسوية:</span>
                <span className="font-black text-[#0F172A]">
                  {entry.gateway_name || 'محفظة المنصة الداخلية'}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="font-bold text-slate-500">مرجع التسوية:</span>
                <span className="font-black text-[#0F172A]" dir="ltr">
                  {entry.gateway_reference || '—'}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="font-bold text-slate-500">تاريخ ووقت القيد:</span>
                <span className="font-black text-[#0F172A]" dir="ltr">
                  {formatDateTime(entry.created_at)}
                </span>
              </div>

              <div className="border-t border-slate-100 pt-2 flex justify-between items-center">
                <span className="font-black text-[#0F172A]">
                  المبلغ المقيد ({entry.flow_direction}):
                </span>
                <span
                  className={`text-[16px] font-black ${
                    isIncoming ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                  dir="ltr"
                >
                  {isIncoming ? '+ ' : '- '}
                  {Math.abs(amount).toLocaleString()} YER
                </span>
              </div>
            </div>

            <p className="text-[11px] font-bold text-slate-500 text-center leading-relaxed">
              {entry.description}
            </p>
          </div>

          {/* ملخص الأرصدة والعمولة */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-[12px]">
            {isOrderRelease && (
              <>
                <div className="flex justify-between">
                  <span className="font-bold text-slate-500">
                    إجمالي قيمة الطلب الفرعي:
                  </span>
                  <span className="font-black text-[#0F172A]" dir="ltr">
                    {grossOrderAmount.toLocaleString()} YER
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-slate-500">
                    عمولة المنصة المقتطعة (5%):
                  </span>
                  <span className="font-black text-[#DC2626]" dir="ltr">
                    - {platformCommission.toLocaleString()} YER
                  </span>
                </div>
              </>
            )}

            <div className="flex justify-between">
              <span className="font-black text-[#0F172A]">
                الرصيد التراكمي بعد الحركة:
              </span>
              <span className="font-black text-[#0057FF]" dir="ltr">
                {balanceAfter.toLocaleString()} YER
              </span>
            </div>
          </div>

          {/* أزرار الطباعة والإغلاق */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 py-3 bg-[#071739] hover:bg-[#0c2354] text-white rounded-xl text-[13px] font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-sky-400" />
              <span>طباعة السند المحاسبي (PDF)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[13px] font-black transition-colors cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};