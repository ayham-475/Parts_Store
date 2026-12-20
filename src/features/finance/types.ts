export type FinanceTabType = 'wallet' | 'ledger' | 'payouts' | 'receipts';
export type PayoutFilterType = 'ALL' | 'pending' | 'processing' | 'completed' | 'rejected';

export interface VendorWallet {
  id: number | string;
  store_id: string | number;
  available_balance_yer: number;
  escrow_balance_yer: number;
  locked_for_payout_yer: number;
  total_earned_yer: number;
  status: 'active' | 'frozen' | 'suspended' | string;
  created_at: string;
  updated_at: string;
}

export interface WalletLedgerTransaction {
  id: number | string;
  trx_number: string;
  wallet_id: number | string;
  balance_bucket: 'available' | 'escrow' | 'locked_for_payout' | string;
  transaction_type:
    | 'escrow_release'
    | 'order_escrow_in'
    | 'payout_lock'
    | 'payout_completed'
    | 'commission_deduction'
    | 'return_deduction'
    | 'cancellation_compensation'
    | string;
  flow_direction: 'CREDIT' | 'DEBIT';
  amount_yer: number;
  balance_after_trx: number;
  reference_type: 'sub_order' | 'payout_request' | 'return_request' | string;
  reference_id: number | string;
  gateway_name: string | null;
  gateway_reference: string | null;
  description: string;
  idempotency_key?: string;
  created_by_user_id?: number | string | null;
  created_at: string;
}

export interface PayoutRequest {
  id: number | string;
  payout_number: string;
  wallet_id: number | string;
  requested_amount_yer: number;
  bank_transfer_fee_yer: number;
  net_transferred_yer: number;
  payout_method: 'kuraimi' | 'jawali' | 'onecash' | 'floosak' | string;
  account_number: string;
  account_holder_name: string;
  status: 'pending' | 'processing' | 'completed' | 'rejected' | string;
  bank_reference_number: string | null;
  transfer_receipt_url: string | null;
  rejection_reason: string | null;
  processed_by_user_id?: number | string | null;
  created_at: string;
  processed_at: string | null;
}

export interface CreatePayoutPayload {
  wallet_id: number | string;
  requested_amount_yer: number;
  bank_transfer_fee_yer: number;
  net_transferred_yer: number;
  payout_method: string;
  account_number: string;
  account_holder_name: string;
  status: 'pending';
}

export interface PayoutMethodOption {
  id: 'kuraimi' | 'jawali' | 'onecash' | 'floosak';
  name: string;
  fullName: string;
  accountLabel: string;
  placeholder: string;
  feeYer: number;
}