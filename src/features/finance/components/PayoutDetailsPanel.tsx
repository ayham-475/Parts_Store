'use client';

import React from 'react';
import {
  Download,
  ExternalLink,
  AlertCircle,
  Clock,
  CheckCircle2,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { PayoutRequest } from '../types';

interface PayoutDetailsPanelProps {
  payout: PayoutRequest | null;
  storeName?: string;
  onRetryRejectedPayout?: () => void;
}

const METHOD_NAMES: Record<string, { short: string; full: string }> = {
  kuraimi: {
    short: 'بنك الكريمي',
    full: 'بنك الكريمي للتمويل الأصغر الإسلامي',
  },
  jawali: {
    short: 'محفظة جوالي',
    full: 'محفظة جوالي (Jawali)',
  },
  onecash: {
    short: 'ون كاش (OneCash)',
    full: 'محفظة ون كاش للنقود الإلكترونية',
  },
  floosak: {
    short: 'محفظة فلوسك',
    full: 'محفظة فلوسك (Floosak)',
  },
};

function formatDateTime(iso?: string | null): string {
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

export const PayoutDetailsPanel = ({
  payout,
  storeName,
  onRetryRejectedPayout,
}: PayoutDetailsPanelProps) => {
  if (!payout) {
    return (
      <div
        className="bg-white rounded-2xl border border-slate-200/90 p-8 shadow-2xs flex flex-col items-center justify-center h-full text-center text-slate-400"
        dir="rtl"
      >
        <FileText className="w-8 h-8 mb-2 text-slate-300" />
        <p className="text-xs font-black">
          اختر طلب سحب من القائمة لعرض تفاصيل الحوالة والإشعار
        </p>
      </div>
    );
  }

  const isCompleted = payout.status === 'completed';
  const isRejected = payout.status === 'rejected';
  const isProcessing = payout.status === 'processing';

  const methodInfo = METHOD_NAMES[
    String(payout.payout_method ?? '').toLowerCase()
  ] ?? {
    short: payout.payout_method || 'تحويل بنكي',
    full: payout.payout_method || 'تحويل بنكي / محفظة إلكترونية',
  };

  const displayNumber = payout.payout_number || `#${payout.id}`;
  const requestedAmount = Number(payout.requested_amount_yer ?? 0);
  const transferFee = Number(payout.bank_transfer_fee_yer ?? 0);
  const netTransferred = Number(payout.net_transferred_yer ?? 0);

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between h-full"
      dir="rtl"
    >
      <div className="space-y-4">
        {/* 1. ترويسة البطاقة */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div
              className={`w-1.5 h-6 rounded-full ${
                isCompleted
                  ? 'bg-[#10B981]'
                  : isRejected
                  ? 'bg-[#EF4444]'
                  : 'bg-[#F59E0B]'
              }`}
            />
            <h2 className="text-[17px] font-black text-[#0F172A]">
              <span>تفاصيل الحوالة </span>
              <span dir="ltr">{displayNumber}</span>
            </h2>
          </div>

          {isCompleted && (
            <span className="px-3 py-1 rounded-lg bg-[#D1FAE5] text-[#059669] text-[11.5px] font-black">
              تم التحويل ✓
            </span>
          )}
          {isProcessing && (
            <span className="px-3 py-1 rounded-lg bg-blue-50 text-[#0057FF] text-[11.5px] font-black">
              قيد التنفيذ
            </span>
          )}
          {payout.status === 'pending' && (
            <span className="px-3 py-1 rounded-lg bg-[#FEF3C7] text-[#D97706] text-[11.5px] font-black">
              قيد المراجعة
            </span>
          )}
          {isRejected && (
            <span className="px-3 py-1 rounded-lg bg-[#FEE2E2] text-[#DC2626] text-[11.5px] font-black">
              مرفوض !
            </span>
          )}
        </div>

        {/* 2. صندوق تفصيل المبالغ والرسوم من payout_requests */}
        <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-bold text-slate-600">
              المبلغ المطلوب (<span dir="ltr">requested_amount_yer</span>):
            </span>
            <span className="font-black text-[#0F172A]" dir="ltr">
              {requestedAmount.toLocaleString()} YER
            </span>
          </div>

          <div className="flex items-center justify-between text-[12px]">
            <span className="font-bold text-slate-600">
              رسوم التحويل البنكي (<span dir="ltr">bank_transfer_fee_yer</span>):
            </span>
            <span className="font-black text-[#DC2626]" dir="ltr">
              - {transferFee.toLocaleString()} YER
            </span>
          </div>

          <div className="border-t border-slate-200/80 pt-2.5 flex items-center justify-between">
            <span className="text-[12.5px] font-black text-[#0F172A]">
              الصافي المحول (<span dir="ltr">net_transferred_yer</span>)
            </span>
            <span
              className={`text-[16px] font-black ${
                isRejected ? 'text-slate-400 line-through' : 'text-[#059669]'
              }`}
              dir="ltr"
            >
              {netTransferred.toLocaleString()} YER
            </span>
          </div>
        </div>

        {/* 3. بيانات الحساب المستفيد */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 space-y-2">
          <h3 className="text-[12px] font-black text-[#0057FF] mb-2">
            بيانات الحساب المستفيد (<span dir="ltr">payout_requests</span>)
          </h3>

          <div className="flex items-center justify-between text-[11.5px]">
            <span className="font-bold text-slate-500">طريقة السحب:</span>
            <span className="font-black text-[#0F172A]">{methodInfo.full}</span>
          </div>

          <div className="flex items-center justify-between text-[11.5px] gap-2">
            <span className="font-bold text-slate-500 shrink-0">
              رقم الحساب والمستفيد:
            </span>
            <span className="font-black text-[#0F172A] text-left">
              <span dir="ltr">{payout.account_number || '—'}</span> —{' '}
              {payout.account_holder_name || '—'}
            </span>
          </div>

          <div className="flex items-center justify-between text-[11.5px]">
            <span className="font-bold text-slate-500">
              تاريخ الطلب (<span dir="ltr">created_at</span>):
            </span>
            <span className="font-black text-[#0F172A]" dir="ltr">
              {formatDateTime(payout.created_at)}
            </span>
          </div>

          <div className="flex items-center justify-between text-[11.5px]">
            <span className="font-bold text-slate-500">
              تاريخ التنفيذ (<span dir="ltr">processed_at</span>):
            </span>
            <span
              className={`font-black ${
                isCompleted
                  ? 'text-[#059669]'
                  : isRejected
                  ? 'text-[#DC2626]'
                  : 'text-amber-600'
              }`}
              dir="ltr"
            >
              {payout.processed_at
                ? formatDateTime(payout.processed_at)
                : isRejected
                ? 'تم الرفض'
                : 'بانتظار المعالجة'}
            </span>
          </div>
        </div>

        {/* 4. إشعار الحوالة المرفق (transfer_receipt_url & bank_reference_number) */}
        <div>
          <h4
            className="text-[12px] font-black text-[#0F172A] mb-2 text-left"
            dir="ltr"
          >
            إشعار الحوالة المرفق (transfer_receipt_url)
          </h4>

          <div className="border-2 border-dashed border-blue-200 bg-[#F8FAFC] rounded-2xl p-4 flex items-center justify-center">
            <div className="w-full max-w-[310px] bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden text-center">
              <div className="bg-[#1E3A8A] text-white py-2 px-3 text-[11.5px] font-black">
                إشعار تحويل مالي - {methodInfo.short}
              </div>
              <div className="p-3.5 space-y-1.5 text-[11px]">
                <p className="font-bold text-slate-600">
                  رقم الحوالة المرجعي:{' '}
                  <span className="font-black text-[#0F172A]" dir="ltr">
                    {payout.bank_reference_number || 'قيد الإصدار'}
                  </span>
                </p>
                <p className="font-bold text-slate-600">
                  المبلغ المحول:{' '}
                  <span className="font-black text-[#059669]" dir="ltr">
                    {netTransferred.toLocaleString()} YER
                  </span>
                </p>
                <p className="font-bold text-slate-600 truncate">
                  المستفيد:{' '}
                  <span className="font-black text-[#0F172A]">
                    {payout.account_holder_name || storeName || '—'}
                  </span>
                </p>

                {payout.transfer_receipt_url ? (
                  <a
                    href={payout.transfer_receipt_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pt-1.5 inline-flex items-center justify-center gap-1 text-[10.5px] font-black text-[#0057FF] hover:underline"
                  >
                    <span>فتح ملف إشعار الحوالة المرفق</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span className="pt-1 block text-[10px] font-bold text-slate-400">
                    {isRejected
                      ? 'لا يوجد إشعار تحويل لرفض الطلب'
                      : 'سيُرفق إيصال التحويل فور تنفيذ الحوالة'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 5. حالة التدقيق المالي أو سبب الرفض الحقيقي (rejection_reason) */}
        {isRejected ? (
          <div className="bg-[#FFF5F5] border border-red-200 rounded-xl p-3 text-right space-y-1.5">
            <p className="text-[11.5px] font-black text-[#DC2626] flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                سبب الرفض (<span dir="ltr">rejection_reason</span>):
              </span>
            </p>
            <p className="text-[11.5px] font-bold text-[#B91C1C]">
              {payout.rejection_reason || 'تم رفض الطلب لعدم مطابقة بيانات الحساب.'}
            </p>
            <p className="text-[10.5px] font-bold text-slate-600">
              تم فك الحجز وإعادة مبلغ{' '}
              <strong dir="ltr">{requestedAmount.toLocaleString()} YER</strong> إلى
              رصيدك المتاح في المحفظة.
            </p>
          </div>
        ) : isCompleted ? (
          <div className="bg-[#F0FDF4] border border-emerald-200/80 rounded-xl p-3 text-right">
            <p className="text-[11px] font-black text-[#059669] flex items-center gap-1.5 mb-0.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>حالة التسوية المحاسبية:</span>
            </p>
            <p className="text-[11px] font-bold text-slate-700">
              تم اعتماد الحوالة وإقفال الرصيد المحجوز في دفتر الأستاذ برقم مرجعي{' '}
              <span className="font-black" dir="ltr">
                {payout.bank_reference_number || displayNumber}
              </span>
              .
            </p>
          </div>
        ) : (
          <div className="bg-[#EFF6FF] border border-blue-200/80 rounded-xl p-3 text-right">
            <p className="text-[11px] font-black text-[#1E40AF] flex items-center gap-1.5 mb-0.5">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>حالة الطلب الحالية:</span>
            </p>
            <p className="text-[11px] font-bold text-slate-700">
              المبلغ{' '}
              <span className="font-black" dir="ltr">
                {requestedAmount.toLocaleString()} YER
              </span>{' '}
              محجوز حالياً في رصيد السحوبات المعلقة ريثما يتم التحويل المصرفي.
            </p>
          </div>
        )}
      </div>

      {/* 6. زر الإجراء السفلي الديناميكي */}
      {isRejected && onRetryRejectedPayout ? (
        <button
          type="button"
          onClick={onRetryRejectedPayout}
          className="mt-4 w-full py-3 bg-[#DC2626] hover:bg-red-700 text-white rounded-xl text-[13px] font-black transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>تحديث بيانات الحساب وإرسال طلب جديد</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            if (payout.transfer_receipt_url) {
              window.open(payout.transfer_receipt_url, '_blank', 'noopener,noreferrer');
            } else {
              window.print();
            }
          }}
          className="mt-4 w-full py-3 bg-[#0057FF] hover:bg-blue-700 text-white rounded-xl text-[13px] font-black transition-colors shadow-sm shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>
            {payout.transfer_receipt_url
              ? 'تحميل صورة إشعار الحوالة المرفق'
              : 'طباعة تفاصيل طلب السحب (PDF)'}
          </span>
        </button>
      )}
    </div>
  );
};