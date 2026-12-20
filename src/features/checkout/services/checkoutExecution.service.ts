import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import {
  CartService,
  getOrCreateGuestCartToken,
} from '../../cart/services/cart.services';
import {
  CheckoutLineItemSummary,
  UnifiedCheckoutPayload,
  YemenPaymentChannel,
} from '../types';

const PLATFORM_COMMISSION_RATE = 0.05;

export interface ExecutedOrderResult {
  orderId: string | number;
  orderNumber: string;
  pickupCode: string;
  paymentRequestNumber: string;
  paymentStatus: string;
}

const EP = API_ENDPOINTS as Record<string, string>;
const ROUTES = {
  customerOrders: EP.customerOrders || '/customer_orders',
  vendorSubOrders: EP.vendorSubOrders || '/vendor_sub_orders',
  orderItems: EP.orderItems || '/order_items',
  paymentRequests: EP.paymentRequests || '/payment_requests',
  paymentReceipts: EP.paymentReceipts || '/payment_receipts',
  inventory: EP.inventory || '/inventories',
  inventoryReservations: EP.inventoryReservations || '/inventory_reservations',
  vendorWallets: EP.vendorWallets || '/vendor_wallets',
  walletLedger: EP.walletLedgerTransactions || '/wallet_ledger_transactions',
};

const isInstantWallet = (ch: YemenPaymentChannel) =>
ch   === 'jawali' || ch === 'onecash' || ch === 'floosak' || ch === 'mahfazati';

function makeSecuritySeal(storeId: string | number): string {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `SEAL-${storeId}-${rand}`;
}


export const CheckoutExecutionService = {
  async executeUnifiedCheckout(
    payload: UnifiedCheckoutPayload
  ): Promise<ExecutedOrderResult> {
    const now = new Date().toISOString();
    const year = new Date().getFullYear();
    const guestToken = payload.buyer.userId
      ? null
      : getOrCreateGuestCartToken();

    const orderNumber = `ORD-${year}-${Math.floor(100000 + Math.random() * 900000)}`;
    const paymentRequestNumber = `PAY-${year}-${Math.floor(100000 + Math.random() * 900000)}`;
    const pickupCode = String(Math.floor(1000 + Math.random() * 9000));

    const walletChannel = isInstantWallet(payload.payment.channel);
    const bankChannel = payload.payment.channel === 'kuraimi_deposit';

    let paymentStatus = 'pending';
    if (payload.payment.channel === 'cod') paymentStatus = 'cod_pending';
    else if (payload.payment.channel === 'workshop_credit') paymentStatus = 'credit_approved';
    else if (bankChannel) paymentStatus = 'awaiting_verification';
    else if (walletChannel) {
      paymentStatus =
        payload.payment.remainingAmountYer === 0 ? 'paid' : 'partially_paid';
    }

    const delegateSummary = payload.delivery.delegate.enabled
      ? `${payload.delivery.delegate.name} (${payload.delivery.delegate.phone})`
      : null;

    // 1. إنشاء الطلب الموحد في customer_orders
    const createdOrder = await apiRequest<{ id: string | number }>(
      ROUTES.customerOrders,
      {
        method: 'POST',
        body: JSON.stringify({
          user_id: payload.buyer.userId,
          guest_session_token: guestToken,
          order_number: orderNumber,
          grand_total_yer: payload.financialSummary.grandTotalYer,
          total_tax_amount_yer: payload.financialSummary.vatAmountYer,
          payment_method: payload.payment.channel,
          checkout_type: payload.meta.checkoutType,
          buyer_mode: payload.meta.buyerMode,
          delivery_method: payload.delivery.method,
          recipient_name: payload.delivery.recipientName,
          workshop_receiver_name: payload.delivery.workshopReceiverName,
          need_tax_invoice: payload.delivery.needTaxInvoice,
          primary_phone: payload.delivery.primaryPhone,
          backup_phone: payload.delivery.backupPhone,
          governorate: payload.delivery.governorateName,
          district: payload.delivery.district,
          nearest_landmark: payload.delivery.nearestLandmark,
          gps_location_link: payload.delivery.gpsLocationLink,
          gps_coordinates: payload.delivery.coordinates,
          delivery_window: payload.delivery.deliveryWindow,
          cargo_company: payload.delivery.cargoCompany,
          delegate_info: delegateSummary,
          delivery_notes: payload.delivery.notes,
          pickup_verification_code: pickupCode,
          created_at: now,
        }),
      }
    );

    // 2. تجزئة الطلب حسب المتاجر
    const itemsByStore = new Map<
      string,
      { storeName: string; items: CheckoutLineItemSummary[] }
    >();
    for (const item of payload.items) {
      const sId = String(item.storeId);
      const group = itemsByStore.get(sId);
      if (group) group.items.push(item);
      else itemsByStore.set(sId, { storeName: item.storeName, items: [item] });
    }

    const storesCount = Math.max(1, itemsByStore.size);
    const perStoreShippingYer = Math.round(
      payload.financialSummary.shippingFeeYer / storesCount
    );
    
    const vendorStatus =
      paymentStatus === 'awaiting_verification' ||
      paymentStatus === 'partially_paid'
        ? 'awaiting_payment'
        : 'preparing';

    for (const [storeId, group] of itemsByStore.entries()) {
      const storeSubTotal = group.items.reduce(
        (sum, it) => sum + it.lineTotalYer,
        0
      );
      const platformCommission = Math.round(
        storeSubTotal * PLATFORM_COMMISSION_RATE
      );
      const netVendorPayout =
        storeSubTotal + perStoreShippingYer - platformCommission;

      const shippingProvider =
        payload.delivery.method === 'store_pickup'
          ? 'استلام مباشر من المتجر'
          : payload.delivery.method === 'intercity_cargo'
          ? payload.delivery.cargoCompany || 'شحن مكاتب النقل'
          : 'مندوب غيار السريع';

      const createdSubOrder = await apiRequest<{ id: string | number }>(
        ROUTES.vendorSubOrders,
        {
          method: 'POST',
          body: JSON.stringify({
            customer_order_id: createdOrder.id,
            store_id: storeId,
            store_name: group.storeName,
            sub_total_yer: storeSubTotal,
            shipping_fee_yer: perStoreShippingYer,
            platform_commission: platformCommission,
            net_vendor_payout: netVendorPayout,
            shipping_provider: shippingProvider,
            tracking_number: `TRK-${storeId}-${Math.floor(10000 + Math.random() * 90000)}`,
            vendor_status: vendorStatus,
            created_at: now,
          }),
        }
      );

      await Promise.all(
        group.items.map(async (it) => {
          await apiRequest(ROUTES.orderItems, {
            method: 'POST',
            body: JSON.stringify({
              sub_order_id: createdSubOrder.id,
              inventory_id: it.inventoryId,
              part_name: it.partName,
              oem_number: it.oemNumber,
              quantity: it.quantity,
              unit_price_yer: it.unitPriceYer,
              is_fitment_verified: it.isFitmentVerified,
              security_seal_code: makeSecuritySeal(storeId),
            }),
          });

          if (it.inventoryId != null) {
            await apiRequest(ROUTES.inventoryReservations, {
              method: 'POST',
              body: JSON.stringify({
                user_id: payload.buyer.userId,
                guest_session_token: guestToken,
                inventory_id: it.inventoryId,
                store_id: storeId,
                reserved_qty: it.quantity,
                status: 'converted',
                expires_at: now,
                created_at: now,
              }),
            }).catch(() => null);

            const invRecord = await apiRequest<any>(
              `${ROUTES.inventory}/${encodeURIComponent(String(it.inventoryId))}`,
              { method: 'GET' }
            ).catch(() => null);

            if (invRecord?.inventory) {
              const nextQty = Math.max(
                0,
                Number(invRecord.inventory.available_qty || 0) - it.quantity
              );
              await apiRequest(
                `${ROUTES.inventory}/${encodeURIComponent(String(it.inventoryId))}`,
                {
                  method: 'PATCH',
                  body: JSON.stringify({
                    inventory: {
                      ...invRecord.inventory,
                      available_qty: nextQty,
                      last_sold_at: now,
                    },
                  }),
                }
              ).catch(() => null);
            }
          }
        })
      );

      const wallets = await apiRequest<any[]>(
        `${ROUTES.vendorWallets}?store_id=${ encodeURIComponent(storeId)}`,
        { method: 'GET' }
      ).catch(() => []);

      let walletId: string | number = '1';
      let nextEscrow = netVendorPayout;

      if (Array.isArray(wallets) && wallets.length > 0) {
        const w = wallets[0];
        walletId = w.id;
        nextEscrow =
          Number(w.escrow_balance_yer ?? w.pending_escrow_yer ?? 0) +
          netVendorPayout;

        await apiRequest(`${ROUTES.vendorWallets}/${w.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            escrow_balance_yer: nextEscrow,
            updated_at: now,
          }),
        }).catch(() => null);
      }

      await apiRequest(ROUTES.walletLedger, {
        method: 'POST',
        body: JSON.stringify({
          trx_number: `TRX-${year}-${Math.floor(1000 + Math.random() * 9000)}`,
          wallet_id: walletId,
          balance_bucket: 'escrow',
          transaction_type: 'order_escrow_hold',
          flow_direction: 'CREDIT',
          amount_yer: netVendorPayout,
          balance_after_trx: nextEscrow,
          reference_type: 'sub_order',
          reference_id: createdSubOrder.id,
          gateway_name: payload.payment.channelTitle,
          gateway_reference: paymentRequestNumber,
          description: `حجز صافي مبيعات الطلب الفرعي #${createdSubOrder.id} من الفاتورة ${orderNumber}`,
          idempotency_key: `escrow_hold_${createdSubOrder.id}_${Date.now()}`,
          created_by_user_id: payload.buyer.userId,
          created_at: now,
        }),
      }).catch(() => null);
    }

    // 3. إنشاء مطالبة الدفع في payment_requests
    const createdPaymentReq = await apiRequest<{ id: string | number }>(
      ROUTES.paymentRequests,
      {
        method: 'POST',
        body: JSON.stringify({
          request_number: paymentRequestNumber,
          customer_order_id: createdOrder.id,
          order_number: orderNumber,
          user_id: payload.buyer.userId,
          guest_session_token: guestToken,
          payment_channel: payload.payment.channel,
          amount_yer: payload.financialSummary.grandTotalYer,
          paid_amount_yer:
            walletChannel || payload.payment.channel === 'workshop_credit'
              ? payload.payment.payNowAmountYer
              : 0,
          remaining_amount_yer:
            walletChannel || payload.payment.channel === 'workshop_credit'
              ? payload.payment.remainingAmountYer
              : payload.financialSummary.grandTotalYer,
          status: paymentStatus,
          expires_at: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
          created_at: now,
          updated_at: now,
        }),
      }
    ).catch(() => ({ id: Date.now() }));

    // 4. تسجيل إيصال الدفع في payment_receipts
    if (walletChannel || bankChannel) {
      await apiRequest(ROUTES.paymentReceipts, {
        method: 'POST',
        body: JSON.stringify({
          payment_request_id: createdPaymentReq.id,
          customer_order_id: createdOrder.id,
          payment_channel: payload.payment.channel,
          receipt_number: walletChannel
            ? payload.payment.walletPurchaseCode
            : payload.payment.bankReceiptNumber,
          transferred_amount_yer: payload.payment.payNowAmountYer,
          payer_phone:
            payload.payment.walletPhone || payload.delivery.primaryPhone,
          sender_name:
            payload.payment.bankSenderName || payload.delivery.recipientName,
          receipt_image_url: payload.payment.receiptImageUrl,
          verification_status: walletChannel ? 'approved' : 'pending_review',
          rejection_reason: null,
          created_at: now,
        }),
      }).catch(() => null);
    }

    // 5. تفريغ السلة بالكامل
    await CartService.clearUserCart(
      payload.buyer.userId,
      payload.meta.cartType
    );

    return {
      orderId: createdOrder.id,
      orderNumber,
      pickupCode,
      paymentRequestNumber,
      paymentStatus,
    };
  },
};