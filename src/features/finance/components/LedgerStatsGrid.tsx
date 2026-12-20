import React, { useMemo } from 'react';
import { VendorWallet, WalletLedgerTransaction } from '../types';

interface LedgerStatsGridProps {
  transactions: WalletLedgerTransaction[];
  wallet: VendorWallet | null;
}

export const LedgerStatsGrid = ({
  transactions,
  wallet,
}: LedgerStatsGridProps) => {
  const summary = useMemo(() => {
    const totalCredit = transactions
      .filter((t) => t.flow_direction === 'CREDIT')
      .reduce((sum, t) => sum + Number(t.amount_yer ?? 0), 0);

    const totalDebit = transactions
      .filter((t) => t.flow_direction === 'DEBIT')
      .reduce((sum, t) => sum + Number(t.amount_yer ?? 0), 0);

    const escrowCount = transactions.filter(
      (t) => t.balance_bucket === 'escrow'
    ).length;

    const lastTrxNumber =
      transactions[0]?.trx_number ||
      (transactions[0]?.id ? `#${transactions[0].id}` : '—');

    return {
      totalCredit,
      totalDebit,
      availableBalance: Number(wallet?.available_balance_yer ?? 0),
      escrowBalance: Number(wallet?.escrow_balance_yer ?? 0),
      escrowCount,
      lastTrxNumber,
    };
  }, [transactions, wallet]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" dir="rtl">
      {/* 1. إجمالي التدفقات الواردة (CREDIT) */}
      <div className="bg-white rounded-2xl border border-emerald-300/90 p-4 flex items-center justify-between shadow-2xs">
        <div className="flex-1 text-right pl-3">
          <p className="text-[12px] font-extrabold text-[#059669] mb-1.5">
            إجمالي التدفقات الواردة (<span dir="ltr">CREDIT +</span>)
          </p>
          <div className="flex items-baseline gap-1.5 mb-1.5">
            <span
              className="text-[24px] font-black leading-none text-[#059669]"
              dir="ltr"
            >
              + {summary.totalCredit.toLocaleString()}
            </span>
            <span className="text-[12px] font-black text-[#059669]">ريال</span>
          </div>
          <p className="text-[11px] font-bold text-slate-500">
            مبيعات محررة وتعويضات تجهيز
          </p>
        </div>
        <div className="w-1.5 h-16 rounded-full bg-[#10B981] shrink-0" />
      </div>

      {/* 2. إجمالي التدفقات الصادرة (DEBIT) */}
      <div className="bg-white rounded-2xl border border-red-200/90 p-4 flex items-center justify-between shadow-2xs">
        <div className="flex-1 text-right pl-3">
          <p className="text-[12px] font-extrabold text-[#DC2626] mb-1.5">
            إجمالي التدفقات الصادرة (<span dir="ltr">DEBIT -</span>)
          </p>
          <div className="flex items-baseline gap-1.5 mb-1.5">
            <span
              className="text-[24px] font-black leading-none text-[#DC2626]"
              dir="ltr"
            >
              - {summary.totalDebit.toLocaleString()}
            </span>
            <span className="text-[12px] font-black text-[#DC2626]">ريال</span>
          </div>
          <p className="text-[11px] font-bold text-slate-500">
            سحب أرباح، عمولات المنصة، ومرتجعات
          </p>
        </div>
        <div className="w-1.5 h-16 rounded-full bg-[#EF4444] shrink-0" />
      </div>

      {/* 3. الرصيد المتاح المستقر (available_balance_yer) */}
      <div className="bg-white rounded-2xl border border-blue-300/90 p-4 flex items-center justify-between shadow-2xs">
        <div className="flex-1 text-right pl-3">
          <p className="text-[12px] font-extrabold text-[#1E3A8A] mb-1.5">
            الرصيد المتاح المستقر (<span dir="ltr">available_balance</span>)
          </p>
          <div className="flex items-baseline gap-1.5 mb-1.5">
            <span
              className="text-[24px] font-black leading-none text-[#0057FF]"
              dir="ltr"
            >
              {summary.availableBalance.toLocaleString()}
            </span>
            <span className="text-[12px] font-black text-[#0057FF]">ريال</span>
          </div>
          <p className="text-[11px] font-bold text-slate-500">
            آخر قيد مسجل: <span dir="ltr">{summary.lastTrxNumber}</span>
          </p>
        </div>
        <div className="w-1.5 h-16 rounded-full bg-[#0057FF] shrink-0" />
      </div>

      {/* 4. رصيد الضمان المعلق (escrow_balance_yer) */}
      <div className="bg-white rounded-2xl border border-amber-300/90 p-4 flex items-center justify-between shadow-2xs">
        <div className="flex-1 text-right pl-3">
          <p className="text-[12px] font-extrabold text-[#D97706] mb-1.5">
            رصيد الضمان المعلق (<span dir="ltr">escrow_balance</span>)
          </p>
          <div className="flex items-baseline gap-1.5 mb-1.5">
            <span
              className="text-[24px] font-black leading-none text-[#D97706]"
              dir="ltr"
            >
              {summary.escrowBalance.toLocaleString()}
            </span>
            <span className="text-[12px] font-black text-[#D97706]">ريال</span>
          </div>
          <p className="text-[11px] font-bold text-slate-500">
            {summary.escrowCount} حركات قيد فترة الضمان
          </p>
        </div>
        <div className="w-1.5 h-16 rounded-full bg-[#F59E0B] shrink-0" />
      </div>
    </div>
  );
};