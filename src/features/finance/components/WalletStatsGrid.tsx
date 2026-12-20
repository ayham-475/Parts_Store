import React, { useMemo } from 'react';
import { Wallet } from 'lucide-react';
import {
  PayoutRequest,
  VendorWallet,
  WalletLedgerTransaction,
} from '../types';

interface WalletStatsGridProps {
  wallet: VendorWallet | null;
  transactions: WalletLedgerTransaction[];
  payouts: PayoutRequest[];
}

const WALLET_STATUS_LABELS: Record<string, string> = {
  active: 'نشطة (active)',
  frozen: 'مجمدة (frozen)',
  suspended: 'موقوفة (suspended)',
};

export const WalletStatsGrid = ({
  wallet,
  transactions,
  payouts,
}: WalletStatsGridProps) => {
  const stats = useMemo(() => {
    const availableBalance = Number(wallet?.available_balance_yer ?? 0);
    const escrowBalance = Number(wallet?.escrow_balance_yer ?? 0);
    const lockedForPayout = Number(wallet?.locked_for_payout_yer ?? 0);
    const totalEarned = Number(wallet?.total_earned_yer ?? 0);

    // صافي المبيعات المحررة من القيود الواردة
    const releasedSalesYer = transactions
      .filter(
        (t) =>
          t.flow_direction === 'CREDIT' &&
          t.transaction_type === 'escrow_release'
      )
      .reduce((sum, t) => sum + Number(t.amount_yer ?? 0), 0);

    // إجمالي الحوالات المكتملة من جدول payout_requests
    const completedPayouts = payouts.filter((p) => p.status === 'completed');
    const totalWithdrawnYer = completedPayouts.reduce(
      (sum, p) => sum + Number(p.requested_amount_yer ?? 0),
      0
    );

    return {
      availableBalance,
      escrowBalance,
      lockedForPayout,
      netSalesDisplay: releasedSalesYer > 0 ? releasedSalesYer : totalEarned,
      totalWithdrawnYer,
      completedPayoutsCount: completedPayouts.length,
      statusLabel:
        WALLET_STATUS_LABELS[String(wallet?.status ?? 'active')] ??
        wallet?.status ??
        'نشطة',
    };
  }, [wallet, transactions, payouts]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" dir="rtl">
      {/* 1. بطاقة الرصيد المتاح للسحب الفوري (available_balance_yer) */}
      <div className="bg-gradient-to-l from-[#0A1628] to-[#0F2537] rounded-2xl p-4 text-white shadow-sm border border-slate-800 flex items-center justify-between relative overflow-hidden">
        <div className="z-10 text-right flex-1">
          <p className="text-[11.5px] font-bold text-slate-300 mb-1.5">
            الرصيد المتاح للسحب الفوري (<span dir="ltr">available_balance_yer</span>)
          </p>
          <div className="flex items-baseline gap-1.5 mb-2">
            <span
              className="text-[26px] font-black tracking-tight text-white leading-none"
              dir="ltr"
            >
              {stats.availableBalance.toLocaleString()}
            </span>
            <span className="text-[12px] font-black text-[#10B981]">ريال يمني</span>
          </div>
          <p className="text-[10.5px] font-bold text-slate-300">
            حالة المحفظة:{' '}
            <span className="text-[#10B981] font-black">{stats.statusLabel}</span>
            {stats.lockedForPayout > 0 && (
              <span className="text-amber-300 mr-1.5">
                • محجوز للسحب: {stats.lockedForPayout.toLocaleString()} YER
              </span>
            )}
          </p>
        </div>

        <div className="w-11 h-11 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0 mr-2">
          <Wallet className="w-5 h-5 text-[#10B981]" />
        </div>
      </div>

      {/* 2. بطاقة رصيد الضمان المعلق (escrow_balance_yer) */}
      <div className="bg-[#FFFDF7] rounded-2xl border border-amber-200/90 p-4 flex items-center justify-between shadow-2xs">
        <div className="flex-1 text-right pl-3">
          <p className="text-[12px] font-extrabold text-[#B45309] mb-1.5">
            رصيد الضمان المعلق (<span dir="ltr">escrow_balance_yer</span>)
          </p>
          <div className="flex items-baseline gap-1.5 mb-2">
            <span
              className="text-[25px] font-black leading-none text-[#D97706]"
              dir="ltr"
            >
              {stats.escrowBalance.toLocaleString()}
            </span>
            <span className="text-[12px] font-black text-[#D97706]">ريال</span>
          </div>
          <p className="text-[11px] font-bold text-slate-500">
            طلبات قيد التسليم أو فترة حماية الضمان
          </p>
        </div>
        <div className="w-1.5 h-16 rounded-full bg-[#F59E0B] shrink-0" />
      </div>

      {/* 3. بطاقة صافي أرباح المبيعات (total_earned_yer) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex items-center justify-between shadow-2xs">
        <div className="flex-1 text-right pl-3">
          <p className="text-[12px] font-extrabold text-slate-600 mb-1.5">
            صافي أرباح المبيعات (<span dir="ltr">total_earned_yer</span>)
          </p>
          <div className="flex items-baseline gap-1.5 mb-2">
            <span
              className="text-[25px] font-black leading-none text-[#0F172A]"
              dir="ltr"
            >
              {stats.netSalesDisplay.toLocaleString()}
            </span>
            <span className="text-[12px] font-black text-[#0284C7]">ريال</span>
          </div>
          <p className="text-[11px] font-black text-[#0284C7]">
            صافي مستحقات التاجر بعد خصم عمولة المنصة
          </p>
        </div>
        <div className="w-1.5 h-16 rounded-full bg-[#0EA5E9] shrink-0" />
      </div>

      {/* 4. بطاقة إجمالي الأرباح المسحوبة */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex items-center justify-between shadow-2xs">
        <div className="flex-1 text-right pl-3">
          <p className="text-[12px] font-extrabold text-slate-600 mb-1.5">
            إجمالي الأرباح المسحوبة
          </p>
          <div className="flex items-baseline gap-1.5 mb-2">
            <span
              className="text-[25px] font-black leading-none text-[#1E293B]"
              dir="ltr"
            >
              {stats.totalWithdrawnYer.toLocaleString()}
            </span>
            <span className="text-[12px] font-bold text-slate-500">ريال</span>
          </div>
          <p className="text-[11px] font-bold text-slate-500">
            عبر {stats.completedPayoutsCount} حوالات بنكية مكتملة
          </p>
        </div>
        <div className="w-1.5 h-16 rounded-full bg-slate-400 shrink-0" />
      </div>
    </div>
  );
};