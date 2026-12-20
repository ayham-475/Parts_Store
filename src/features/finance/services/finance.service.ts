import { apiRequest, apiPaginatedRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import type {
  WalletSummaryStats,
  WalletTransaction,
  PayoutRequest,
} from '../types';

export interface LedgerBatchParams {
  walletId: number | string;
  page: number;
  limit?: number;
  search?: string;
  transactionType?: string;
  flowDirection?: string;
  gatewayName?: string;
  signal?: AbortSignal;
}

export interface PayoutBatchParams {
  walletId: number | string;
  page: number;
  limit?: number;
  status?: string;
  signal?: AbortSignal;
}

export const FinanceService = {
  // 1. جلب المحفظة أولاً عبر storeId، ثم جلب أول 20 قيداً وأول 20 طلب سحب بالتوازي عبر wallet.id الحقيقي
  async GetFinanceData(storeId: string | number, signal?: AbortSignal) {
    const wallets = await apiRequest<WalletSummaryStats[]>(
      `${API_ENDPOINTS.vendorWallets}?store_id=${encodeURIComponent(String(storeId))}`,
      { method: 'GET', signal }
    );

    const wallet = Array.isArray(wallets)
      ? wallets.find((w) => String(w.store_id) === String(storeId)) ?? null
      : null;

    // إذا لم تُنشأ محفظة للمتجر بعد في db.json، نرجع قيماً فارغة آمنة دون طلبات إضافية
    if (!wallet) {
      return {
        wallet: null,
        ledgers: { items: [] as WalletTransaction[], totalCount: 0 },
        payouts: { items: [] as PayoutRequest[], totalCount: 0 },
      };
    }

   const [ledgers, payouts] = await Promise.all([
  apiPaginatedRequest<WalletTransaction>(
    `${API_ENDPOINTS.walletLedgerTransactions}?wallet_id=${wallet.id}&_page=1&_per_page=20&_limit=20&_sort=-created_at`,
    { method: 'GET', signal }
  ),
  apiPaginatedRequest<PayoutRequest>(
    `${API_ENDPOINTS.payoutRequests}?wallet_id=${wallet.id}&_page=1&_per_page=20&_limit=20&_sort=-created_at`,
    { method: 'GET', signal }
  ),
]);
    return {
      wallet,
      ledgers, // { items, totalCount }
      payouts, // { items, totalCount }
    };
  },

  // 2. جلب دفعة 20 قيداً عند البحث أو الفلترة أو الضغط على زر "عرض المزيد"
  async getLedgerBatch(params: LedgerBatchParams) {
    const query = new URLSearchParams({
      wallet_id: String(params.walletId),
      _page: String(params.page),
      _limit: String(params.limit ?? 20),
      _sort: 'created_at',
      _order: 'desc',
    });

    if (params.search?.trim()) query.append('q', params.search.trim());
    if (params.transactionType && params.transactionType !== 'ALL') {
      query.append('transaction_type', params.transactionType);
    }
    if (params.flowDirection && params.flowDirection !== 'ALL') {
      query.append('flow_direction', params.flowDirection);
    }
    if (params.gatewayName && params.gatewayName !== 'ALL') {
      query.append('gateway_name', params.gatewayName);
    }

    return apiPaginatedRequest<WalletTransaction>(
      `${API_ENDPOINTS.walletLedgerTransactions}?${query.toString()}`,
      { method: 'GET', signal: params.signal }
    );
  },

  // 3. جلب دفعة 20 طلب سحب عند الفلترة أو الضغط على زر "عرض المزيد"
  async getPayoutsBatch(params: PayoutBatchParams) {
    const query = new URLSearchParams({
      wallet_id: String(params.walletId),
      _page: String(params.page),
      _limit: String(params.limit ?? 20),
      _sort: 'created_at',
      _order: 'desc',
    });

    if (params.status && params.status !== 'ALL') {
      query.append('status', params.status);
    }

    return apiPaginatedRequest<PayoutRequest>(
      `${API_ENDPOINTS.payoutRequests}?${query.toString()}`,
      { method: 'GET', signal: params.signal }
    );
  },
};