'use client';

import React from 'react';
import { Plus, Download, Printer } from 'lucide-react';
import { FinanceTabType } from '../types';
interface FinanceSubHeaderProps {
  activeTab: FinanceTabType;
  onTabChange: (tab: FinanceTabType) => void;
  payoutsCount: number;
  receiptsCount: number;
  ledgerCount: number;
  availableBalanceYer: number;
  onOpenNewPayoutModal: () => void;
  onExportStatement?: () => void;
}
export const FinanceSubHeader = ({
  activeTab,
  onTabChange,
  payoutsCount,
  receiptsCount,
  ledgerCount,
  availableBalanceYer,
  onOpenNewPayoutModal,
  onExportStatement,
}: FinanceSubHeaderProps) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4" dir="rtl">
      {/* التبويبات الكبسولية (يمين) */}
      <div className="bg-[#EAEFF5] p-1.5 rounded-xl flex flex-wrap items-center gap-1 border border-slate-200/70">
        <button
          type="button"
          onClick={() => onTabChange('wallet')}
          className={`px-4 py-2 rounded-lg text-[12.5px] font-black transition-all cursor-pointer ${
            activeTab === 'wallet'
              ? 'bg-white text-[#0057FF] shadow-xs'
              : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          المحفظة السريعة
        </button>

        <button
          type="button"
          onClick={() => onTabChange('payouts')}
          className={`px-4 py-2 rounded-lg text-[12.5px] font-black transition-all cursor-pointer ${
            activeTab === 'payouts'
              ? 'bg-white text-[#0057FF] shadow-xs'
              : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          طلبات سحب الأرباح ({Number(payoutsCount ?? 0)})
        </button>

        <button
          type="button"
          onClick={() => onTabChange('receipts')}
          className={`px-4 py-2 rounded-lg text-[12.5px] font-black transition-all cursor-pointer ${
            activeTab === 'receipts'
              ? 'bg-white text-[#0057FF] shadow-xs'
              : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          تسويات الطلبات والضمان ({Number(receiptsCount ?? 0)})
        </button>

        <button
          type="button"
          onClick={() => onTabChange('ledger')}
          className={`px-4 py-2 rounded-lg text-[12.5px] font-black transition-all cursor-pointer ${
            activeTab === 'ledger'
              ? 'bg-white text-[#0057FF] shadow-xs'
              : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          سجل المعاملات المالية ({Number(ledgerCount ?? 0)})
        </button>
      </div>

      {/* الأزرار الديناميكية (يسار) */}
      <div className="flex flex-wrap items-center gap-2.5">
        {activeTab === 'payouts' ? (
          <>
            <div className="px-4 py-2.5 bg-[#F0FDF4] border border-emerald-300 rounded-xl text-[12.5px] font-black text-[#059669] shadow-2xs">
              <span>الرصيد المتاح للسحب: </span>
              <span dir="ltr">
                {Number(availableBalanceYer ?? 0).toLocaleString()} YER
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenNewPayoutModal}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#059669] hover:bg-[#047857] text-white rounded-xl text-[12.5px] font-black transition-colors shadow-sm shadow-emerald-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>طلب سحب أرباح جديد</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onOpenNewPayoutModal}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-[#059669] hover:bg-[#047857] text-white rounded-xl text-[12.5px] font-black transition-colors shadow-sm shadow-emerald-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>سحب أرباح</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-[12.5px] font-black text-[#0F172A] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>طباعة ملخص القيود</span>
            </button>

            <button
              type="button"
              onClick={onExportStatement}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#0057FF] hover:bg-blue-700 text-white rounded-xl text-[12.5px] font-black transition-colors shadow-sm shadow-blue-500/20 cursor-pointer"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              <span>تصدير كشف الحساب</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};