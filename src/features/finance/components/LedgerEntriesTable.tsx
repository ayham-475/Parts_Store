'use client';

import React from 'react';
import { ArrowUpLeft, ArrowDownRight } from 'lucide-react';
import { WalletLedgerTransaction } from '../types';

interface LedgerEntriesTableProps {
  entries: WalletLedgerTransaction[];
  selectedEntryId: number | string;
  onSelectEntry: (id: number | string) => void;
  currentPage: number;
  onPageChange: (page: number) => void;
  totalCount: number;
  pageSize?: number;
}

const TX_TYPE_TITLES: Record<string, string> = {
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

export const LedgerEntriesTable = ({
  entries,
  selectedEntryId,
  onSelectEntry,
  currentPage,
  onPageChange,
  totalCount,
  pageSize = 20,
}: LedgerEntriesTableProps) => {
  const totalPages = Math.max(1, Math.ceil(Number(totalCount ?? 0) / pageSize));
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).reverse();

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col h-full justify-between"
      dir="rtl"
    >
      <div className="overflow-x-auto overflow-y-auto max-h-[600px] no-scrollbar">
        <div className="min-w-[780px]">
          {/* ترويسة الجدول الثابتة */}
          <div className="bg-[#F8FAFC] sticky top-0 z-10 border-b border-slate-200/90 py-3.5 px-4 grid grid-cols-12 items-center text-[11.5px] font-extrabold text-slate-600">
            <div className="col-span-5 text-right">
              رقم وبيان المعاملة (<span dir="ltr">transaction_type</span>)
            </div>
            <div className="col-span-2 text-center">البوابة والمرجع</div>
            <div className="col-span-2 text-center">
              المبلغ (<span dir="ltr">amount_yer</span>)
            </div>
            <div className="col-span-2 text-center">
              الرصيد بعد الحركة (<span dir="ltr">balance_after_trx</span>)
            </div>
            <div className="col-span-1 text-center">الوعاء</div>
          </div>

          {/* صفوف القيود المحاسبية */}
          <div className="divide-y divide-slate-100 p-2 space-y-1.5">
            {entries.map((entry) => {
              const isSelected = String(entry.id) === String(selectedEntryId);
              const isIncoming = entry.flow_direction === 'CREDIT';
              const isEscrow = entry.balance_bucket === 'escrow';
              const isLocked = entry.balance_bucket === 'locked_for_payout';

              const refLabel =
                entry.reference_type === 'sub_order'
                  ? `Sub-Order #${entry.reference_id}`
                  : entry.reference_type === 'payout_request'
                  ? `Payout #${entry.reference_id}`
                  : entry.reference_id
                  ? `#${entry.reference_id}`
                  : '';

              return (
                <div
                  key={entry.id}
                  onClick={() => onSelectEntry(entry.id)}
                  className={`py-3 px-3.5 rounded-xl grid grid-cols-12 items-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#EFF6FF]/90 border-2 border-[#0057FF] shadow-2xs'
                      : isEscrow
                      ? 'bg-[#FFFBEB] hover:bg-[#FEF3C7]/60 border border-amber-200/80'
                      : 'bg-white hover:bg-slate-50/80 border border-transparent'
                  }`}
                >
                  {/* 1. رقم وبيان المعاملة */}
                  <div className="col-span-5 flex items-start gap-3 pl-2">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isIncoming
                          ? 'bg-[#D1FAE5] text-[#059669]'
                          : 'bg-[#FEE2E2] text-[#DC2626]'
                      }`}
                    >
                      {isIncoming ? (
                        <ArrowDownRight className="w-4 h-4 stroke-[2.5]" />
                      ) : (
                        <ArrowUpLeft className="w-4 h-4 stroke-[2.5]" />
                      )}
                    </div>

                    <div className="text-right min-w-0 flex-1">
                      <p
                        className={`text-[12.5px] font-black truncate ${
                          isEscrow ? 'text-[#92400E]' : 'text-[#0F172A]'
                        }`}
                      >
                        {TX_TYPE_TITLES[entry.transaction_type] ??
                          entry.description}
                      </p>

                      <p
                        className="text-[10.5px] font-bold text-slate-500 mt-0.5 truncate"
                        dir="ltr"
                      >
                        {entry.trx_number || `#${entry.id}`} •{' '}
                        {formatDateTime(entry.created_at)}
                      </p>

                      <p
                        className={`text-[10px] font-extrabold mt-0.5 truncate ${
                          isEscrow
                            ? 'text-[#D97706]'
                            : refLabel
                            ? 'text-[#0057FF]'
                            : 'text-slate-400'
                        }`}
                      >
                        {refLabel ? `${refLabel} — ` : ''}
                        {entry.description}
                      </p>
                    </div>
                  </div>

                  {/* 2. البوابة والمرجع */}
                  <div className="col-span-2 text-center px-1">
                    <p className="text-[11.5px] font-black text-[#0F172A] truncate">
                      {entry.gateway_name || 'محفظة المنصة'}
                    </p>
                    <p
                      className="text-[10.5px] font-extrabold text-[#0057FF] mt-0.5 truncate"
                      dir="ltr"
                    >
                      {entry.gateway_reference || '—'}
                    </p>
                  </div>

                  {/* 3. المبلغ */}
                  <div className="col-span-2 text-center">
                    <span
                      dir="ltr"
                      className={`text-[13.5px] font-black ${
                        isEscrow
                          ? 'text-[#D97706]'
                          : isIncoming
                          ? 'text-[#059669]'
                          : 'text-[#DC2626]'
                      }`}
                    >
                      {isIncoming ? '+' : '-'}{' '}
                      {Number(entry.amount_yer ?? 0).toLocaleString()}
                    </span>
                  </div>

                  {/* 4. الرصيد بعد الحركة */}
                  <div className="col-span-2 text-center">
                    <span
                      dir="ltr"
                      className={`text-[12.5px] font-black ${
                        isEscrow ? 'text-[#B45309]' : 'text-[#0F172A]'
                      }`}
                    >
                      {Number(entry.balance_after_trx ?? 0).toLocaleString()} YER
                    </span>
                  </div>

                  {/* 5. حالة الوعاء المالي (balance_bucket) */}
                  <div className="col-span-1 flex justify-center">
                    {isEscrow ? (
                      <span className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-[#FEF3C7] text-[#D97706] text-[10px] font-black">
                        ضمان
                      </span>
                    ) : isLocked ? (
                      <span className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-blue-50 text-[#0057FF] text-[10px] font-black">
                        محجوز
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-[#D1FAE5] text-[#059669] text-[10px] font-black">
                        متاح
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {entries.length === 0 && (
              <div className="py-12 text-center text-[13px] font-bold text-slate-400">
                لا توجد قيود محاسبية مطابقة لمعايير البحث.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* شريط الترقيم السفلي الديناميكي */}
      <div className="border-t border-slate-100 px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white">
        <p className="text-[12px] font-bold text-slate-500">
          عرض {entries.length} من أصل {Number(totalCount ?? 0)} قيد ومعاملة مالية
        </p>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5" dir="ltr">
            {pages.map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-[12px] font-black border transition-all cursor-pointer ${
                  currentPage === page
                    ? 'bg-[#0057FF] text-white border-[#0057FF] shadow-2xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};