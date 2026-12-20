'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  ShieldCheck,
  Clock,
  Eye,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import { WalletLedgerTransaction } from '../types';

interface CustomerReceiptsTabProps {
  transactions: WalletLedgerTransaction[];
  escrowBalanceYer?: number;
  onPreviewReceipt: (transaction: WalletLedgerTransaction) => void;
}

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

export const CustomerReceiptsTab = ({
  transactions,
  escrowBalanceYer = 0,
  onPreviewReceipt,
}: CustomerReceiptsTabProps) => {
  const [filterBucket, setFilterBucket] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');

  // تصفية الحركات المرتبطة بالطلبات (sub_order) فقط
  const orderTransactions = useMemo(() => {
    return transactions.filter(
      (trx) =>
        trx.reference_type === 'sub_order' ||
        trx.transaction_type === 'escrow_release' ||
        trx.transaction_type === 'order_escrow_in'
    );
  }, [transactions]);

  const releasedCount = useMemo(
    () =>
      orderTransactions.filter((t) => t.balance_bucket === 'available').length,
    [orderTransactions]
  );

  const escrowCount = useMemo(
    () => orderTransactions.filter((t) => t.balance_bucket === 'escrow').length,
    [orderTransactions]
  );

  const filteredTransactions = useMemo(() => {
    return orderTransactions.filter((trx) => {
      const matchesBucket =
        filterBucket === 'ALL' || trx.balance_bucket === filterBucket;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        String(trx.trx_number ?? '').toLowerCase().includes(q) ||
        String(trx.gateway_reference ?? '').toLowerCase().includes(q) ||
        String(trx.reference_id ?? '').toLowerCase().includes(q) ||
        String(trx.description ?? '').toLowerCase().includes(q);
      return matchesBucket && matchesSearch;
    });
  }, [orderTransactions, filterBucket, search]);

  return (
    <div className="space-y-4 animate-in fade-in duration-300" dir="rtl">
      {/* شريط ملخص التسويات والضمان المعلق من vendor_wallets */}
      <div className="bg-gradient-to-l from-[#071739] to-[#0F2952] rounded-2xl p-4 text-white flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-[#34D399]" />
          </div>
          <div>
            <h3 className="text-[14px] font-black text-white">
              سجل تسويات الطلبات وحماية الضمان (<span dir="ltr">Escrow Settlements</span>)
            </h3>
            <p className="text-[11.5px] font-bold text-slate-300 mt-0.5">
              تُحفظ مستحقات الطلبات في رصيد الضمان حتى تأكيد الاستلام، ثم تُفرج تلقائياً لرصيدك المتاح للسحب.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[12px] font-black">
          <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15">
            <span className="text-slate-300">تسويات مفرج عنها: </span>
            <span className="text-[#34D399]">{releasedCount} عملية</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-400/30">
            <span className="text-amber-200">رصيد الضمان المعلق: </span>
            <span className="text-amber-300" dir="ltr">
              {Number(escrowBalanceYer ?? 0).toLocaleString()} YER
            </span>
          </div>
        </div>
      </div>

      {/* شريط الفلاتر والبحث */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: `جميع التسويات (${orderTransactions.length})` },
            { id: 'available', label: `تم الإفراج للمتاح (${releasedCount})` },
            { id: 'escrow', label: `معلق بالضمان (${escrowCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterBucket(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-[12px] font-black transition-all cursor-pointer ${
                filterBucket === tab.id
                  ? 'bg-[#0057FF] text-white shadow-2xs'
                  : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-100 border border-slate-200/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[260px] flex-1 max-w-[360px]">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث برقم القيد TRX، رقم الطلب، أو مرجع الضمان..."
            className="w-full h-10 pr-9 pl-4 rounded-xl border border-slate-200 bg-[#F8FAFC] focus:bg-white focus:border-[#0057FF] outline-none text-[12px] font-bold text-slate-700"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
        </div>
      </div>

      {/* جدول التسويات المعتمد على wallet_ledger_transactions */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto max-h-[460px] no-scrollbar">
          <table className="w-full text-right border-collapse min-w-[900px]">
            <thead className="bg-[#F8FAFC] sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-5 text-[12px] font-extrabold text-slate-600">
                  رقم القيد والطلب الفرعي
                </th>
                <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600">
                  البيان المحاسبي (<span dir="ltr">description</span>)
                </th>
                <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                  قناة التسوية والمرجع
                </th>
                <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                  صافي المبلغ (<span dir="ltr">amount_yer</span>)
                </th>
                <th className="py-3.5 px-4 text-[12px] font-extrabold text-slate-600 text-center">
                  حالة الوعاء المالي
                </th>
                <th className="py-3.5 px-5 text-[12px] font-extrabold text-slate-600 text-center">
                  سند القيد
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-xs font-bold text-slate-400"
                  >
                    لا توجد تسويات طلبات مطابقة للبحث الحالي
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((trx) => {
                  const isHeld = trx.balance_bucket === 'escrow';
                  return (
                    <tr
                      key={trx.id}
                      className={`transition-colors hover:bg-slate-50/80 ${
                        isHeld ? 'bg-[#FFFBEB]/60' : 'bg-white'
                      }`}
                    >
                      <td className="py-3.5 px-5 align-middle">
                        <p className="text-[13px] font-black text-[#0F172A]" dir="ltr">
                          {trx.trx_number || `#${trx.id}`}
                        </p>
                        <p
                          className="text-[11px] font-extrabold text-[#0057FF] mt-0.5"
                          dir="ltr"
                        >
                          Sub-Order #{trx.reference_id}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-middle">
                        <p className="text-[12.5px] font-bold text-[#0F172A] max-w-[300px] leading-snug">
                          {trx.description}
                        </p>
                        <p
                          className="text-[10.5px] font-bold text-slate-400 mt-0.5"
                          dir="ltr"
                        >
                          {formatDateTime(trx.created_at)}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-middle text-center">
                        <p className="text-[12px] font-black text-[#0F172A]">
                          {trx.gateway_name || 'محفظة الضمان (Escrow)'}
                        </p>
                        <p
                          className="text-[11px] font-extrabold text-[#0057FF] mt-0.5"
                          dir="ltr"
                        >
                          {trx.gateway_reference || '—'}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-middle text-center">
                        <span
                          className="inline-flex items-center gap-1 text-[14px] font-black text-[#059669]"
                          dir="ltr"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          {Number(trx.amount_yer ?? 0).toLocaleString()} YER
                        </span>
                      </td>

                      <td className="py-3.5 px-4 align-middle text-center">
                        {isHeld ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#FEF3C7] text-[#D97706] text-[11px] font-black">
                            <Clock className="w-3 h-3" />
                            <span>معلق بالضمان (Escrow)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#D1FAE5] text-[#059669] text-[11px] font-black">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>مُفرج عنه للمتاح</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-5 align-middle text-center">
                        <button
                          type="button"
                          onClick={() => onPreviewReceipt(trx)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#EFF6FF] hover:bg-blue-100 text-[#0057FF] border border-blue-200 rounded-lg text-[11.5px] font-black transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>معاينة السند</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};