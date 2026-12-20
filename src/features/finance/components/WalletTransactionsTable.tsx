'use client';

import React from 'react';
import { ArrowUpLeft, ArrowDownRight } from 'lucide-react';
import { WalletLedgerTransaction } from '../types';

interface WalletTransactionsTableProps {
  transactions: WalletLedgerTransaction[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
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

const REF_BADGE_STYLES: Record<string, string> = {
  sub_order: 'bg-[#EFF6FF] text-[#0057FF] border-blue-200/60',
  payout_request: 'bg-[#F1F5F9] text-[#334155] border-slate-200/80',
  return_request: 'bg-[#FEE2E2] text-[#DC2626] border-red-200/60',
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

export const WalletTransactionsTable = ({
  transactions,
  totalCount,
  currentPage,
  onPageChange,
  pageSize = 20,
}: WalletTransactionsTableProps) => {
  const totalPages = Math.max(1, Math.ceil(Number(totalCount ?? 0) / pageSize));
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).reverse();

  return (
    <div
      className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col"
      dir="rtl"
    >
      <div className="overflow-x-auto overflow-y-auto max-h-[440px] no-scrollbar scroll-smooth">
        <table className="w-full text-right border-collapse min-w-[980px]">
          <thead className="bg-[#F8FAFC] sticky top-0 z-10 border-b border-slate-200/90">
            <tr>
              <th className="py-3.5 px-6 text-[12px] font-extrabold text-slate-600">
                رقم ونوع المعاملة (<span dir="ltr">transaction_type</span>)
              </th>
              <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                المرجع المرتبط
              </th>
              <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                بوابة الدفع والمرجع
              </th>
              <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                المبلغ والاتجاه (<span dir="ltr">amount_yer</span>)
              </th>
              <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                الرصيد بعد الحركة
              </th>
              <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                الوعاء المالي
              </th>
              <th className="py-3.5 px-6 text-[12px] font-extrabold text-slate-600 text-center">
                التاريخ
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {transactions.map((trx, idx) => {
              const isIncoming = trx.flow_direction === 'CREDIT';
              const isEscrow = trx.balance_bucket === 'escrow';
              const isLocked = trx.balance_bucket === 'locked_for_payout';

              const refLabel =
                trx.reference_type === 'sub_order'
                  ? `Order #${trx.reference_id}`
                  : trx.reference_type === 'payout_request'
                  ? `Payout #${trx.reference_id}`
                  : trx.reference_type === 'return_request'
                  ? `RMA #${trx.reference_id}`
                  : trx.reference_id
                  ? `#${trx.reference_id}`
                  : '—';

              const badgeStyle =
                REF_BADGE_STYLES[String(trx.reference_type ?? '')] ??
                'bg-[#F1F5F9] text-[#334155] border-slate-200/80';

              return (
                <tr
                  key={`${trx.id}-${idx}`}
                  className="hover:bg-slate-50/70 transition-colors bg-white"
                >
                  {/* 1. رقم ونوع المعاملة */}
                  <td className="py-4 px-6 align-middle">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isIncoming
                            ? 'bg-[#D1FAE5] text-[#059669]'
                            : 'bg-[#FEE2E2] text-[#DC2626]'
                        }`}
                      >
                        {isIncoming ? (
                          <ArrowUpLeft className="w-4 h-4 stroke-[2.5]" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4 stroke-[2.5]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-black text-[#0F172A]">
                          {TX_TYPE_TITLES[trx.transaction_type] ??
                            trx.description}
                        </p>
                        <p className="text-[11px] font-bold text-slate-400 mt-0.5 truncate max-w-[320px]">
                          <span dir="ltr" className="text-[#0057FF] font-extrabold">
                            {trx.trx_number || `#${trx.id}`}
                          </span>{' '}
                          • {trx.description}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* 2. المرجع المرتبط */}
                  <td className="py-4 px-4 align-middle text-center">
                    <span
                      dir="ltr"
                      className={`inline-flex items-center justify-center px-3 py-1 rounded-lg text-[11.5px] font-black border ${badgeStyle}`}
                    >
                      {refLabel}
                    </span>
                  </td>

                  {/* 3. بوابة الدفع والمرجع */}
                  <td className="py-4 px-4 align-middle text-center">
                    <p className="text-[12.5px] font-black text-[#0F172A]">
                      {trx.gateway_name || 'محفظة المنصة'}
                    </p>
                    <p
                      className="text-[10.5px] font-bold text-slate-400 mt-0.5"
                      dir="ltr"
                    >
                      {trx.gateway_reference || '—'}
                    </p>
                  </td>

                  {/* 4. المبلغ والاتجاه */}
                  <td className="py-4 px-4 align-middle text-center">
                    <span
                      dir="ltr"
                      className={`text-[14px] font-black ${
                        isIncoming ? 'text-[#059669]' : 'text-[#DC2626]'
                      }`}
                    >
                      {isIncoming ? '+' : '-'}{' '}
                      {Number(trx.amount_yer ?? 0).toLocaleString()} YER
                    </span>
                  </td>

                  {/* 5. الرصيد بعد الحركة */}
                  <td
                    className="py-4 px-4 align-middle text-center text-[13.5px] font-black text-[#0F172A]"
                    dir="ltr"
                  >
                    {Number(trx.balance_after_trx ?? 0).toLocaleString()} YER
                  </td>

                  {/* 6. الوعاء المالي */}
                  <td className="py-4 px-4 align-middle text-center">
                    {isEscrow ? (
                      <span className="inline-flex items-center justify-center px-3 py-1 rounded-lg bg-[#FEF3C7] text-[#D97706] text-[11px] font-black">
                        معلق بالضمان
                      </span>
                    ) : isLocked ? (
                      <span className="inline-flex items-center justify-center px-3 py-1 rounded-lg bg-blue-50 text-[#0057FF] text-[11px] font-black">
                        محجوز للسحب
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center px-3 py-1 rounded-lg bg-[#D1FAE5] text-[#059669] text-[11px] font-black">
                        متاح
                      </span>
                    )}
                  </td>

                  {/* 7. التاريخ */}
                  <td
                    className="py-4 px-6 align-middle text-center text-[12px] font-bold text-slate-500"
                    dir="ltr"
                  >
                    {formatDateTime(trx.created_at)}
                  </td>
                </tr>
              );
            })}

            {transactions.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="py-12 text-center text-[13px] font-bold text-slate-400"
                >
                  لا توجد معاملات مالية مطابقة لمعايير التصفية المحددة.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* شريط الترقيم السفلي الديناميكي */}
      <div className="border-t border-slate-100 px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white">
        <p className="text-[12px] font-bold text-slate-500">
          عرض {transactions.length} من أصل {Number(totalCount ?? 0)} حركة مالية مسجلة في المحفظة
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