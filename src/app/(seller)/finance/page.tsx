'use client';

import React, { useState, useMemo, useEffect, useContext } from 'react';
import { Loader2 } from 'lucide-react';
import { FinanceSubHeader } from '../../../features/finance/components/FinanceSubHeader';
import { WalletStatsGrid } from '../../../features/finance/components/WalletStatsGrid';
import { WalletFilterBar } from '../../../features/finance/components/WalletFilterBar';
import { WalletTransactionsTable } from '../../../features/finance/components/WalletTransactionsTable';
import { PayoutsListPanel } from '../../../features/finance/components/PayoutsListPanel';
import { PayoutDetailsPanel } from '../../../features/finance/components/PayoutDetailsPanel';
import { CreatePayoutModal } from '../../../features/finance/components/CreatePayoutModal';
import { LedgerStatsGrid } from '../../../features/finance/components/LedgerStatsGrid';
import { LedgerFilterBar } from '../../../features/finance/components/LedgerFilterBar';
import { LedgerEntriesTable } from '../../../features/finance/components/LedgerEntriesTable';
import { AccountingVoucherPanel } from '../../../features/finance/components/AccountingVoucherPanel';
import { CustomerReceiptsTab } from '../../../features/finance/components/CustomerReceiptsTab';
import { ReceiptPreviewModal } from '../../../features/finance/components/ReceiptPreviewModal';

import {
  CreatePayoutPayload,
  FinanceTabType,
  PayoutFilterType,
  PayoutRequest,
  VendorWallet,
  WalletLedgerTransaction,
} from '../../../features/finance/types';
import { FinanceService } from '../../../features/finance/services/finance.service';
import { StoreDataContext } from '../../../Hooks/UseContext/useMerchantStore';

export default function SellerFinancePage() {
  const { store } = useContext(StoreDataContext);

  // البيانات الحقيقية القادمة مباشرة من قاعدة البيانات (بدون أي تحويل)
  const [wallet, setWallet] = useState<VendorWallet | null>(null);
  const [ledger, setLedger] = useState<WalletLedgerTransaction[]>([]);
  const [ledgerTotalCount, setLedgerTotalCount] = useState<number>(0);
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // حالات التبويبات والنوافذ المنبثقة
  const [activeTab, setActiveTab] = useState<FinanceTabType>('wallet');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isNewPayoutModalOpen, setIsNewPayoutModalOpen] = useState<boolean>(false);
  const [previewModalEntry, setPreviewModalEntry] =
    useState<WalletLedgerTransaction | null>(null);

  // حالات التحديد والفلترة لدفتر الأستاذ
  const [selectedLedgerId, setSelectedLedgerId] = useState<number | string>('');
  const [ledgerCategory, setLedgerCategory] = useState<string>('ALL');
  const [ledgerDirection, setLedgerDirection] = useState<string>('ALL');
  const [ledgerGateway, setLedgerGateway] = useState<string>('ALL');
  const [ledgerDateRange, setLedgerDateRange] = useState<string>('');
  const [ledgerRefQuery, setLedgerRefQuery] = useState<string>('');

  // حالات التحديد والفلترة لطلبات السحب
  const [selectedPayoutId, setSelectedPayoutId] = useState<number | string>('');
  const [payoutFilter, setPayoutFilter] = useState<PayoutFilterType>('ALL');

  // حالات الفلترة للمحفظة السريعة
  const [walletCategory, setWalletCategory] = useState<string>('ALL');
  const [walletDirection, setWalletDirection] = useState<string>('ALL');
  const [walletGateway, setWalletGateway] = useState<string>('ALL');
  const [walletSearch, setWalletSearch] = useState<string>('');

  // 1. جلب البيانات من الخادم عند توفر معرّف المتجر
  useEffect(() => {
    if (!store?.id) return;

    let isMounted = true;
    const currentStoreId = store.id;

    async function fetchDataFinance() {
      try {
        setIsLoading(true);
        const {
          wallet: walletData,
          ledgers: ledgersData,
          payouts: payoutsData,
        } = await FinanceService.GetFinanceData(currentStoreId);

        if (!isMounted) return;

        setWallet((walletData as unknown as VendorWallet) ?? null);

        const ledgerItems =
          (ledgersData?.items as unknown as WalletLedgerTransaction[]) ?? [];
        setLedger(ledgerItems);
        setLedgerTotalCount(ledgersData?.totalCount ?? ledgerItems.length);
        if (ledgerItems.length > 0) {
          setSelectedLedgerId((prev) => prev || ledgerItems[0].id);
        }

        const payoutItems =
          (payoutsData?.items as unknown as PayoutRequest[]) ?? [];
        setPayouts(payoutItems);
        if (payoutItems.length > 0) {
          setSelectedPayoutId((prev) => prev || payoutItems[0].id);
        }
      } catch (error) {
        console.error('خطأ أثناء جلب البيانات المالية:', error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchDataFinance();

    return () => {
      isMounted = false;
    };
  }, [store?.id]);

  // استخراج قنوات الدفع الفريدة الموجودة فعلياً في القيود لتغذية القوائم المنسدلة
  const availableGateways = useMemo(() => {
    const names = ledger
      .map((item) => item.gateway_name)
      .filter((name): name is string => Boolean(name));
    return Array.from(new Set(names));
  }, [ledger]);

  // عدد تسويات الطلبات الفرعية للتبويب الثالث
  const orderSettlementsCount = useMemo(() => {
    return ledger.filter(
      (trx) =>
        trx.reference_type === 'sub_order' ||
        trx.transaction_type === 'escrow_release' ||
        trx.transaction_type === 'order_escrow_in'
    ).length;
  }, [ledger]);

  // فلترة القيود المحاسبية
  const filteredLedgerEntries = useMemo(() => {
    return ledger.filter((entry) => {
      const matchesCategory =
        ledgerCategory === 'ALL' || entry.transaction_type === ledgerCategory;
      const matchesDirection =
        ledgerDirection === 'ALL' || entry.flow_direction === ledgerDirection;
      const matchesGateway =
        ledgerGateway === 'ALL' || entry.gateway_name === ledgerGateway;
      const matchesDate =
        !ledgerDateRange ||
        String(entry.created_at ?? '').startsWith(ledgerDateRange);

      const q = ledgerRefQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        String(entry.trx_number ?? '').toLowerCase().includes(q) ||
        String(entry.gateway_reference ?? '').toLowerCase().includes(q) ||
        String(entry.reference_id ?? '').toLowerCase().includes(q) ||
        String(entry.description ?? '').toLowerCase().includes(q);

      return (
        matchesCategory &&
        matchesDirection &&
        matchesGateway &&
        matchesDate &&
        matchesQuery
      );
    });
  }, [
    ledger,
    ledgerCategory,
    ledgerDirection,
    ledgerGateway,
    ledgerDateRange,
    ledgerRefQuery,
  ]);

  const selectedLedgerEntry = useMemo(() => {
    if (ledger.length === 0) return null;
    return (
      ledger.find((e) => String(e.id) === String(selectedLedgerId)) ?? ledger[0]
    );
  }, [ledger, selectedLedgerId]);

  // فلترة معاملات المحفظة السريعة
  const filteredWalletTransactions = useMemo(() => {
    return ledger.filter((trx) => {
      const matchesCategory =
        walletCategory === 'ALL' || trx.transaction_type === walletCategory;
      const matchesDirection =
        walletDirection === 'ALL' || trx.flow_direction === walletDirection;
      const matchesGateway =
        walletGateway === 'ALL' || trx.gateway_name === walletGateway;

      const q = walletSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        String(trx.trx_number ?? '').toLowerCase().includes(q) ||
        String(trx.gateway_reference ?? '').toLowerCase().includes(q) ||
        String(trx.reference_id ?? '').toLowerCase().includes(q) ||
        String(trx.description ?? '').toLowerCase().includes(q);

      return (
        matchesCategory &&
        matchesDirection &&
        matchesGateway &&
        matchesSearch
      );
    });
  }, [ledger, walletCategory, walletDirection, walletGateway, walletSearch]);
  // فلترة طلبات السحب
  const filteredPayouts = useMemo(() => {
    if (payoutFilter === 'ALL') return payouts;
    return payouts.filter((item) => item.status === payoutFilter);
  }, [payouts, payoutFilter]);

  const selectedPayout = useMemo(() => {
    if (payouts.length === 0) return null;
    return (
      payouts.find((p) => String(p.id) === String(selectedPayoutId)) ??
      payouts[0]
    );
  }, [payouts, selectedPayoutId]);

  // إضافة طلب سحب جديد وتحديث أرصدة المحفظة
  const handleAddNewPayout = (payload: CreatePayoutPayload) => {
    const newId = Date.now();
    const newPayout: PayoutRequest = {
      id: newId,
      payout_number: `PAY-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      wallet_id: payload.wallet_id,
      requested_amount_yer: payload.requested_amount_yer,
      bank_transfer_fee_yer: payload.bank_transfer_fee_yer,
      net_transferred_yer: payload.net_transferred_yer,
      payout_method: payload.payout_method,
      account_number: payload.account_number,
      account_holder_name: payload.account_holder_name,
      status: 'pending',
      bank_reference_number: null,
      transfer_receipt_url: null,
      rejection_reason: null,
      processed_by_user_id: null,
      created_at: new Date().toISOString(),
      processed_at: null,
    };

    setPayouts((prev) => [newPayout, ...prev]);
    setSelectedPayoutId(newId);

    setWallet((prev) =>
      prev
        ? {
            ...prev,
            available_balance_yer: Math.max(
              0,
              Number(prev.available_balance_yer ?? 0) -
                payload.requested_amount_yer
            ),
            locked_for_payout_yer:
              Number(prev.locked_for_payout_yer ?? 0) +
              payload.requested_amount_yer,
          }
        : prev
    );

    setActiveTab('payouts');
  };

  if (isLoading && !wallet) {
    return (
      <div
        className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500"
        dir="rtl"
      >
        <Loader2 className="w-8 h-8 animate-spin text-[#0057FF]" />
        <p className="text-xs font-black">جاري تحميل البيانات المالية للمتجر...</p>
      </div>
    );
  }

  const availableBalanceYer = Number(wallet?.available_balance_yer ?? 0);
  const escrowBalanceYer = Number(wallet?.escrow_balance_yer ?? 0);

  return (
    <div className="space-y-4 max-w-[1400px] mx-auto pb-6" dir="rtl">
      <FinanceSubHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        payoutsCount={payouts.length}
        receiptsCount={orderSettlementsCount}
        ledgerCount={ledgerTotalCount}
        availableBalanceYer={availableBalanceYer}
        onOpenNewPayoutModal={() => setIsNewPayoutModalOpen(true)}
      />

      {activeTab === 'ledger' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <LedgerStatsGrid transactions={ledger} wallet={wallet} />

          <LedgerFilterBar
            selectedCategory={ledgerCategory}
            onCategoryChange={setLedgerCategory}
            selectedDirection={ledgerDirection}
            onDirectionChange={setLedgerDirection}
            selectedGateway={ledgerGateway}
            onGatewayChange={setLedgerGateway}
            gatewayOptions={
              availableGateways.length > 0 ? availableGateways : undefined
            }
            dateRange={ledgerDateRange}
            onDateRangeChange={setLedgerDateRange}
            referenceQuery={ledgerRefQuery}
            onReferenceQueryChange={setLedgerRefQuery}
            onResetFilters={() => {
              setLedgerCategory('ALL');
              setLedgerDirection('ALL');
              setLedgerGateway('ALL');
              setLedgerDateRange('');
              setLedgerRefQuery('');
            }}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8">
              <LedgerEntriesTable
                entries={filteredLedgerEntries}
                selectedEntryId={selectedLedgerEntry?.id ?? ''}
                onSelectEntry={setSelectedLedgerId}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                totalCount={ledgerTotalCount}
              />
            </div>

            <div className="lg:col-span-4">
              <AccountingVoucherPanel
                entry={selectedLedgerEntry}
                onOpenReceiptModal={(entry) => setPreviewModalEntry(entry)}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'receipts' && (
        <CustomerReceiptsTab
          transactions={ledger}
          escrowBalanceYer={escrowBalanceYer}
          onPreviewReceipt={(trx) => setPreviewModalEntry(trx)}
        />
      )}

      {activeTab === 'payouts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch animate-in fade-in duration-300">
          <div className="lg:col-span-7">
            <PayoutsListPanel
              payouts={filteredPayouts}
              totalCount={payouts.length}
              selectedPayoutId={selectedPayout?.id ?? ''}
              onSelectPayout={setSelectedPayoutId}
              activeFilter={payoutFilter}
              onFilterChange={setPayoutFilter}
              onRetryRejectedPayout={() => setIsNewPayoutModalOpen(true)}
            />
          </div>

          <div className="lg:col-span-5">
            <PayoutDetailsPanel
              payout={selectedPayout}
              storeName={store?.store_name}
              onRetryRejectedPayout={() => setIsNewPayoutModalOpen(true)}
            />
          </div>
        </div>
      )}

      {activeTab === 'wallet' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <WalletStatsGrid
            wallet={wallet}
            transactions={ledger}
            payouts={payouts}
          />

          <WalletFilterBar
            selectedCategory={walletCategory}
            onCategoryChange={setWalletCategory}
            selectedDirection={walletDirection}
            onDirectionChange={setWalletDirection}
            selectedGateway={walletGateway}
            onGatewayChange={setWalletGateway}
            gatewayOptions={
              availableGateways.length > 0 ? availableGateways : undefined
            }
            searchQuery={walletSearch}
            onSearchChange={setWalletSearch}
            onResetFilters={() => {
              setWalletCategory('ALL');
              setWalletDirection('ALL');
              setWalletGateway('ALL');
              setWalletSearch('');
            }}
          />

          <WalletTransactionsTable
            transactions={filteredWalletTransactions}
            totalCount={ledgerTotalCount}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      <CreatePayoutModal
        isOpen={isNewPayoutModalOpen}
        onClose={() => setIsNewPayoutModalOpen(false)}
        walletId={wallet?.id ?? ''}
        availableBalanceYer={availableBalanceYer}
        escrowBalanceYer={escrowBalanceYer}
        defaultBeneficiaryName={store?.store_name ?? ''}
        onSubmitPayout={handleAddNewPayout}
      />

      <ReceiptPreviewModal
        entry={previewModalEntry}
        storeName={store?.store_name}
        onClose={() => setPreviewModalEntry(null)}
      />
    </div>
  );
}

