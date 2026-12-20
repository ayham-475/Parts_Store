import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import {
  sanitizePositiveNumber,
  sanitizeRichNote,
  sanitizeText,
  sanitizeYemenPhone,
} from '../../../lib/security/sanitize';
import { EnrichedCartItemView } from '../../cart/services/cart.services';
import { BuyerMode } from '../../cart/types';

export interface CompletePaymentBundle {
  paymentRequest: {
    id: string | number;
    request_number: string;
    customer_order_id: string | number;
    order_number: string;
    user_id?: string | number | null;
    payment_channel: string;
    amount_yer: number;
    paid_amount_yer: number;
    remaining_amount_yer: number;
    status: string;
    expires_at?: string;
    created_at: string;
  };
  customerOrder: {
    id: string | number;
    order_number: string;
    grand_total_yer: number;
    total_tax_amount_yer?: number;
    discount_amount_yer?: number;
    coupon_code?: string | null;
    payment_method: string;
    buyer_mode?: string;
    delivery_method: string;
    recipient_name: string;
    primary_phone: string;
    governorate: string;
    district: string;
    nearest_landmark?: string;
    delivery_window?: string;
    delivery_notes?: string;
    pickup_verification_code?: string;
    created_at: string;
  } | null;
  subOrders: Array<{
    id: string | number;
    customer_order_id: string | number;
    store_id: string | number;
    store_name: string;
    sub_total_yer: number;
    shipping_fee_yer: number;
    vendor_status: string;
    tracking_number?: string;
  }>;
  receipts: Array<{
    id: string | number;
    payment_request_id: string | number;
    customer_order_id: string | number;
    payment_channel: string;
    receipt_number: string;
    transferred_amount_yer: number;
    payer_phone: string;
    sender_name: string;
    receipt_image_url?: string | null;
    verification_status: string;
    rejection_reason?: string | null;
    created_at: string;
  }>;
}

export interface CouponValidationResult {
  valid: boolean;
  code: string | null;
  discountYer: number;
  freeShipping: boolean;
  message: string;
}

interface RawCoupon {
  id: string;
  code: string;
  title: string;
  type: 'percent' | 'fixed' | 'free_shipping';
  value: number;
  min_order_yer: number;
  max_discount_yer: number;
  is_active: boolean;
  expires_at: string;
}

interface RawInventoryCheck {
  id: string | number;
  inventory?: {
    available_qty?: number;
    selling_price_yer?: number;
    b2b_price_yer?: number;
    store_id?: string | number;
  };
  catalog?: {
    name_ar?: string;
  };
}

export const PaymentCheckoutService = {
  async validateInventoryAndCoupon(params: {
    items: EnrichedCartItemView[];
    buyerMode: BuyerMode;
    couponCode?: string | null;
    shippingTotalYer: number;
  }): Promise<{
    stockOk: boolean;
    stockError?: string;
    authoritativeSubtotalYer: number;
    couponResult: CouponValidationResult;
  }> {
    const liveInventories = await apiRequest<RawInventoryCheck[]>(
      API_ENDPOINTS.inventory,
      { method: 'GET' }
    ).catch(() => []);

    const invMap = new Map<string, RawInventoryCheck>();
    (Array.isArray(liveInventories) ? liveInventories : []).forEach((row) =>
      invMap.set(String(row.id), row)
    );

    let authoritativeSubtotalYer = 0;

    for (const item of params.items) {
      const live = invMap.get(String(item.inventory_id));
      const available = Number(live?.inventory?.available_qty ?? item.availableQty ?? 0);
      if (available < item.quantity) {
        return {
          stockOk: false,
          stockError: `الكمية المطلوبة من "${item.partName}" غير متوفرة حالياً (المتاح: ${available}).`,
          authoritativeSubtotalYer: 0,
          couponResult: {
            valid: false,
            code: null,
            discountYer: 0,
            freeShipping: false,
            message: '',
          },
        };
      }

      const retail = Number(
        live?.inventory?.selling_price_yer ?? item.currentUnitPriceYer ?? 0
      );
      const b2b = Number(
        live?.inventory?.b2b_price_yer ?? item.b2bUnitPriceYer ?? retail
      );
      const unitPrice = params.buyerMode === 'b2b' ? b2b : retail;
      authoritativeSubtotalYer += unitPrice * Number(item.quantity || 1);
    }

    let couponResult: CouponValidationResult = {
      valid: false,
      code: null,
      discountYer: 0,
      freeShipping: false,
      message: '',
    };

    const cleanCode = sanitizeText(params.couponCode || '').toUpperCase();
    if (cleanCode) {
      const coupons = await apiRequest<RawCoupon[]>(
        `${API_ENDPOINTS.coupons}?code=${encodeURIComponent(cleanCode)}`,
        { method: 'GET' }
      ).catch(() => []);

      const match = (Array.isArray(coupons) ? coupons : []).find(
        (c) => c.code.toUpperCase() === cleanCode && c.is_active
      );

      if (match && (!match.expires_at || new Date(match.expires_at).getTime() >= Date.now())) {
        if (authoritativeSubtotalYer >= match.min_order_yer) {
          let discountYer = 0;
          let freeShipping = false;
          if (match.type === 'percent') {
            discountYer = Math.min(
              Math.round((authoritativeSubtotalYer * match.value) / 100),
              match.max_discount_yer || authoritativeSubtotalYer
            );
          } else if (match.type === 'fixed') {
            discountYer = Math.min(match.value, authoritativeSubtotalYer);
          } else if (match.type === 'free_shipping') {
            freeShipping = true;
            discountYer = 0;
          }
          couponResult = {
            valid: true,
            code: match.code,
            discountYer,
            freeShipping,
            message: match.title,
          };
        }
      }
    }

    return {
      stockOk: true,
      authoritativeSubtotalYer,
      couponResult,
    };
  },

  async decrementInventoryAfterOrder(
    items: Array<{ inventory_id: string | number | null; quantity: number; partName: string; store_id: string | number }>
  ): Promise<void> {
    const liveInventories = await apiRequest<RawInventoryCheck[]>(
      API_ENDPOINTS.inventory,
      { method: 'GET' }
    ).catch(() => []);

    const invMap = new Map<string, RawInventoryCheck>();
    (Array.isArray(liveInventories) ? liveInventories : []).forEach((r) =>
      invMap.set(String(r.id), r)
    );

    for (const item of items) {
      if (!item.inventory_id) continue;
      const live = invMap.get(String(item.inventory_id));
      if (!live || !live.inventory) continue;

      const currentQty = Number(live.inventory.available_qty ?? 0);
      const nextQty = Math.max(0, currentQty - Number(item.quantity || 1));

      await apiRequest(
        `${API_ENDPOINTS.inventory}/${encodeURIComponent(String(live.id))}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            inventory: {
              ...live.inventory,
              available_qty: nextQty,
              last_sold_at: new Date().toISOString(),
            },
          }),
        }
      ).catch(() => null);

      await apiRequest(API_ENDPOINTS.inventoryMovements, {
        method: 'POST',
        body: JSON.stringify({
          store_id: String(item.store_id || live.inventory.store_id || '6c33'),
          warehouse: 'المستودع الرئيسي',
          type: 'sale_deduction',
          item_name: item.partName,
          item_sku: String(live.id),
          qty_change: -Math.abs(Number(item.quantity || 1)),
          balance_after: nextQty,
          reference: `ORDER-${Date.now().toString().slice(-5)}`,
          reference_type: 'customer_order',
          notes: 'خصم مخزون تلقائي بعد تأكيد طلب شراء من المتجر',
          created_at: new Date().toISOString(),
        }),
      }).catch(() => null);
    }
  },

  async getPaymentBundleByRequestId(
    requestId: string
  ): Promise<CompletePaymentBundle | null> {
    const cleanId = decodeURIComponent(requestId).trim();
    const allRequests = await apiRequest<
      CompletePaymentBundle['paymentRequest'][]
    >(API_ENDPOINTS.paymentRequests, { method: 'GET' }).catch(() => []);

    const paymentRequest = (Array.isArray(allRequests) ? allRequests : []).find(
      (r) =>
        String(r.id) === cleanId ||
        String(r.request_number).toLowerCase() === cleanId.toLowerCase() ||
        String(r.order_number).toLowerCase() === cleanId.toLowerCase()
    );

    if (!paymentRequest) return null;

    const [orders, subOrders, receipts] = await Promise.all([
      apiRequest<NonNullable<CompletePaymentBundle['customerOrder']>[]>(
        API_ENDPOINTS.customerOrders,
        { method: 'GET' }
      ).catch(() => []),
      apiRequest<CompletePaymentBundle['subOrders']>(
        `${API_ENDPOINTS.vendorSubOrders}?customer_order_id=${encodeURIComponent(
          String(paymentRequest.customer_order_id)
        )}`,
        { method: 'GET' }
      ).catch(() => []),
      apiRequest<CompletePaymentBundle['receipts']>(
        `${API_ENDPOINTS.paymentReceipts}?payment_request_id=${encodeURIComponent(
          String(paymentRequest.id)
        )}`,
        { method: 'GET' }
      ).catch(() => []),
    ]);

    const customerOrder =
      (Array.isArray(orders) ? orders : []).find(
        (o) => String(o.id) === String(paymentRequest.customer_order_id)
      ) ?? null;

    return {
      paymentRequest,
      customerOrder,
      subOrders: Array.isArray(subOrders) ? subOrders : [],
      receipts: Array.isArray(receipts) ? receipts : [],
    };
  },

  async submitPaymentReceipt(input: {
    paymentRequestId: string | number;
    customerOrderId: string | number;
    paymentChannel: string;
    receiptNumber: string;
    transferredAmountYer: number;
    payerPhone: string;
    senderName: string;
    notes?: string;
  }): Promise<CompletePaymentBundle | null> {
    const cleanReceiptNo = sanitizeText(input.receiptNumber);
    const cleanPhone = sanitizeYemenPhone(input.payerPhone);
    const cleanSender = sanitizeText(input.senderName);
    const cleanAmount = sanitizePositiveNumber(input.transferredAmountYer, 0);

    if (!cleanReceiptNo || cleanAmount <= 0 || !cleanSender) {
      throw new Error('يرجى إدخال رقم السند، اسم المحوّل، والمبلغ المحول بشكل صحيح.');
    }

    await apiRequest(API_ENDPOINTS.paymentReceipts, {
      method: 'POST',
      body: JSON.stringify({
        payment_request_id: input.paymentRequestId,
        customer_order_id: input.customerOrderId,
        payment_channel: sanitizeText(input.paymentChannel),
        receipt_number: cleanReceiptNo,
        transferred_amount_yer: cleanAmount,
        payer_phone: cleanPhone || sanitizeText(input.payerPhone),
        sender_name: cleanSender,
        receipt_image_url: null,
        verification_status: 'pending_review',
        rejection_reason: null,
        notes: sanitizeRichNote(input.notes || '', 300),
        created_at: new Date().toISOString(),
      }),
    });

    await apiRequest(
      `${API_ENDPOINTS.paymentRequests}/${encodeURIComponent(
        String(input.paymentRequestId)
      )}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'under_verification',
          updated_at: new Date().toISOString(),
        }),
      }
    ).catch(() => null);

    return PaymentCheckoutService.getPaymentBundleByRequestId(
      String(input.paymentRequestId)
    );
  },
};
