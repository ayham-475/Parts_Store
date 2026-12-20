'use client';

import React from 'react';
import { Printer, ShieldCheck, FileText } from 'lucide-react';
import { WalletLedgerTransaction } from '../types';

interface AccountingVoucherPanelProps {
  entry: WalletLedgerTransaction | null;
  onOpenReceiptModal: (entry: WalletLedgerTransaction) => void;
}

const TRANSACTION_TYPE_LABELS: Record<string, string> = {
  escrow_release: 'تحرير صافي مبيعات من الضمان',
  order_escrow_in: 'إيداع مبيعات في الضمان المعلق',
  payout_lock: 'حجز رصيد لطلب سحب أرباح',
  payout_completed: 'صرف حوالة سحب أرباح',
  commission_deduction: 'خصم عمولة المنصة',
  return_deduction: 'خصم تسوية مرتجع',
  cancellation_compensation: 'تعويض إلغاء طلب',
};

const BUCKET_LABELS: Record<string, string> = {
  available: 'الرصيد المتاح للسحب (available)',
  escrow: 'رصيد الضمان المعلق (escrow)',
  locked_for_payout: 'رصيد محجوز لحوالة (locked)',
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

export const AccountingVoucherPanel = ({
  entry,
  onOpenReceiptModal,
}: AccountingVoucherPanelProps) => {
  if (!entry) {
    return (
      <div
        className="bg-white rounded-2xl border border-slate-200 p-8 text-center flex flex-col items-center justify-center h-full text-slate-400"
        dir="rtl"
      >
        <FileText className="w-8 h-8 mb-2 text-slate-300" />
        <p className="text-xs font-black">اختر قيداً من الجدول لعرض سند القيد المحاسبي</p>
      </div>
    );
  }

  const isIncoming = entry.flow_direction === 'CREDIT';
  const amount = Number(entry.amount_yer ?? 0);
  const balanceAfter = Number(entry.balance_after_trx ?? 0);
  const isOrderRelease = entry.transaction_type === 'escrow_release';

  // احتساب تفصيل المبيعات والعمولة (5%) فقط لحركات تحرير مبيعات الطلبات
  const grossOrderAmount = isOrderRelease ? Math.round(amount / 0.95) : amount;
  const platformCommission = isOrderRelease ? Math.max(0, grossOrderAmount - amount) : 0;

  const referenceLabel =
    entry.reference_type === 'sub_order'
      ? `Sub-Order #${entry.reference_id}`
      : entry.reference_type === 'payout_request'
      ? `Payout #${entry.reference_id}`
      : `#${entry.reference_id ?? '—'}`;

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col justify-between h-full"
      dir="rtl"
    >
      <div>
        {/* 1. الهيدر الكحلي للسند */}
        <div className="bg-[#071739] text-white p-4 flex items-center justify-between gap-2">
          <div className="text-right">
            <h2 className="text-[15px] font-black text-white">
              <span>سند قيد معاملة </span>
              <span dir="ltr">{entry.trx_number || `#${entry.id}`}</span>
            </h2>
            <p className="text-[11px] font-extrabold text-sky-400 mt-0.5" dir="ltr">
              {referenceLabel} • Wallet #{entry.wallet_id}
            </p>
          </div>

          <span
            dir="ltr"
            className={`px-3 py-1.5 rounded-lg text-[11.5px] font-black border shrink-0 ${
              isIncoming
                ? 'bg-[#064E3B] text-[#34D399] border-emerald-500/40'
                : 'bg-red-950 text-red-300 border-red-500/40'
            }`}
          >
            {isIncoming ? 'CREDIT + وارد' : 'DEBIT - صادر'}
          </span>
        </div>

        <div className="p-4 space-y-3.5">
          {/* 2. التفصيل المحاسبي من جدول wallet_ledger_transactions */}
          <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-3.5 space-y-2.5">
            <h3 className="text-[12.5px] font-black text-[#0F172A] border-b border-slate-200/70 pb-2">
              التفصيل المحاسبي للقيد (<span dir="ltr">{referenceLabel}</span>)
            </h3>

            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-bold text-slate-600">نوع العملية:</span>
              <span className="font-black text-[#0F172A]">
                {TRANSACTION_TYPE_LABELS[entry.transaction_type] ?? entry.transaction_type}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-bold text-slate-600">
                وعاء الرصيد (<span dir="ltr">balance_bucket</span>):
              </span>
              <span className="font-black text-slate-700">
                {BUCKET_LABELS[entry.balance_bucket] ?? entry.balance_bucket}
              </span>
            </div>

            {isOrderRelease && (
              <>
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-bold text-slate-600">إجمالي مبيعات الطلب الفرعي:</span>
                  <span className="font-black text-[#0F172A]" dir="ltr">
                    {grossOrderAmount.toLocaleString()} YER
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-bold text-slate-600">عمولة المنصة المقتطعة (5%):</span>
                  <span className="font-black text-[#DC2626]" dir="ltr">
                    - {platformCommission.toLocaleString()} YER
                  </span>
                </div>
              </>
            )}

            <div className="border-t border-slate-200/80 pt-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-black text-slate-700">
                  الصافي المقيد (<span dir="ltr">amount_yer</span>):
                </span>
                <span
                  className={`text-[14.5px] font-black ${
                    isIncoming ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                  dir="ltr"
                >
                  {isIncoming ? '+ ' : '- '}
                  {Math.abs(amount).toLocaleString()} YER
                </span>
              </div>

              <div className="flex items-center justify-between text-[11.5px]">
                <span className="font-bold text-slate-600">
                  الرصيد بعد الحركة (<span dir="ltr">balance_after_trx</span>):
                </span>
                <span className="font-black text-[#0057FF]" dir="ltr">
                  {balanceAfter.toLocaleString()} YER
                </span>
              </div>
            </div>
          </div>

          {/* 3. بيانات التسوية والمرجع الداخلي للمنصة */}
          <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 space-y-2">
            <h3 className="text-[12px] font-black text-[#0057FF] mb-1">
              بيانات التسوية والمرجع المحاسبي
            </h3>

            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-bold text-slate-500">
                قناة التسوية (<span dir="ltr">gateway_name</span>):
              </span>
              <span className="font-black text-[#0F172A]">
                {entry.gateway_name || 'محفظة المنصة الداخلية'}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-bold text-slate-500">
                مرجع التسوية (<span dir="ltr">gateway_reference</span>):
              </span>
              <span className="font-black text-[#0F172A]" dir="ltr">
                {entry.gateway_reference || '—'}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-bold text-slate-500">تاريخ القيد:</span>
              <span className="font-black text-slate-700" dir="ltr">
                {formatDateTime(entry.created_at)}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-bold text-slate-500">حالة القيد:</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#D1FAE5] text-[#059669] text-[10.5px] font-black">
                <ShieldCheck className="w-3 h-3" />
                <span>قيد محاسبي موثق وغير قابل للتعديل</span>
              </span>
            </div>

            <p className="text-[11px] font-bold text-slate-600 pt-1.5 border-t border-slate-100 leading-relaxed">
              البيان: {entry.description || '—'}
            </p>
          </div>
        </div>
      </div>

      {/* 4. زر طباعة سند القيد المحاسبي */}
      <div className="p-4 pt-0">
        <button
          type="button"
          onClick={() => onOpenReceiptModal(entry)}
          className="w-full py-3 bg-[#071739] hover:bg-[#0c2354] text-white rounded-xl text-[13px] font-black transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Printer className="w-4 h-4 text-sky-400" />
          <span>طباعة سند القيد المحاسبي (PDF)</span>
        </button>
      </div>
    </div>
  );
};