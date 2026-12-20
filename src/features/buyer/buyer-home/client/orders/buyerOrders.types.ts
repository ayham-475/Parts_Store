export type BuyerSubOrderStatus =
  | 'awaiting_payment'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type BuyerOrderFilterTab =
  | 'all'
  | 'active'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface BuyerOrderLineItem {
  id: string;
  partName: string;
  oemNumber: string;
  quantity: number;
  unitPriceYer: number;
  warrantyDays: number;
  partConditionLabel: string;
  isFitmentVerified: boolean;
  securitySealCode: string;
  returnedQty?: number;
  returnStatusLabel?: string;
}

export interface BuyerVendorSubOrder {
  id: string;
  storeId: string;
  storeName: string;
  storeCity: string;
  vendorStatus: BuyerSubOrderStatus;
  subTotalYer: number;
  shippingFeeYer: number;
  shippingProvider: string;
  trackingNumber: string;
  estimatedDeliveryText: string;
  items: BuyerOrderLineItem[];
}

export interface BuyerUnifiedOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  checkoutType: 'instant' | 'rfq_award';
  paymentMethodLabel: string;
  paymentStatusLabel: string;
  pickupVerificationCode: string;
  deliveryAddressSummary: string;
  subTotalAllYer: number;
  shippingTotalAllYer: number;
  taxAmountYer: number;
  grandTotalYer: number;
  subOrders: BuyerVendorSubOrder[];
}

export interface BuyerReturnSubmission {
  orderId: string;
  subOrderId: string;
  itemId: string;
  returnQty: number;
  reasonCode:
    | 'not_compatible_despite_vin'
    | 'wrong_part_sent'
    | 'damaged_in_shipping'
    | 'changed_mind_unsealed_check';
  sealIntact: boolean;
  notes: string;
}