'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useAuthSession } from '../../../Hooks/UseContext/useAuthSession';
import { CartHeaderHero } from '../../../features/cart/components/CartHeaderHero';
import { StoreCartGroup } from '../../../features/cart/components/StoreCartGroup';
import { SavedForLaterSection } from '../../../features/cart/components/SavedForLaterSection';
import { CartOrderSummary } from '../../../features/cart/components/CartOrderSummary';
import {
  CartFlowStage,
  CheckoutBuyerContext,
  CheckoutFinancialTotals,
  CheckoutLineItemSummary,
  OrderDraftDetails,
  PaymentModalDraft,
  UnifiedCheckoutPayload,
  YEMEN_CARGO_OFFICES,
  YEMEN_GOVERNORATES,
} from '../../../features/checkout/types';
import { YemenCreateOrderPanel } from '../../../features/checkout/components/YemenCreateOrderPanel';
import { OrderDetailsSummaryCard } from '../../../features/checkout/components/OrderDetailsSummaryCard';
import { YemenPaymentModal } from '../../../features/checkout/components/YemenPaymentModal';

import {
  CheckoutExecutionService,
  ExecutedOrderResult,
} from '../../../features/checkout/services/checkoutExecution.service';

import { useCartPage } from '../../../features/cart/hooks/useCartPage';
export default function CartPage() {
  const { user, workshop, role } = useAuthSession();
  const router=useRouter()
  const isWorkshop = role === 'workshop';

  const {
    cartType,
    setCartType,
    buyerMode,
    setBuyerMode,
    storeGroups,
    savedItems,
    totalActiveUnits,
    selectedCount,
    subTotal,
    b2bSavings,
    shippingTotal,
    storeBreakdowns,
    isLoading,
    handleToggleItemSelect,
    handleToggleStoreSelect,
    handleUpdateQty,
    handleSaveForLater,
    handleMoveToCart,
    handleRemoveItem,
  } = useCartPage();

  const [stage, setStage] = useState<CartFlowStage>('cart');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [orderErrors, setOrderErrors] = useState<Record<string, string>>({});

  const [orderDraft, setOrderDraft] = useState<OrderDraftDetails>({
    deliveryMethod: 'city_courier',
    recipientName: '',
    workshopReceiverName: '',
    needTaxInvoice: isWorkshop,
    primaryPhone: '',
    backupPhone: '',
    governorateId: 'sanaa',
    district: YEMEN_GOVERNORATES[0].districts[0],
    nearestLandmark: '',
    gpsOrWhatsappLocation: '',
    savedCoords: null,
    deliveryWindow: 'morning',
    deliveryFromTime: '09:00',
    deliveryToTime: '13:00',
    cargoCompany: YEMEN_CARGO_OFFICES[0],
    isDelegatePickup: false,
    delegateName: '',
    delegatePhone: '',
    notes: '',
  });

  const [paymentDraft, setPaymentDraft] = useState<PaymentModalDraft>({
    channel: isWorkshop ? 'workshop_credit' : 'jawali',
    isSplitPayment: false,
    payNowAmountYer: 0,
    walletPhone: '',
    walletPurchaseCode: '',
    walletPassword: '',
    bankReceiptNumber: '',
    bankSenderName: '',
    receiptPreviewUrl: null,
  });

  useEffect(() => {
    setBuyerMode(isWorkshop ? 'b2b' : 'b2c');

    if (!user) return;
    const defaultRecipient = isWorkshop
      ? workshop?.workshop_name || user.full_name || ''
      : user.full_name || '';

    setOrderDraft((prev) => ({
      ...prev,
      recipientName: prev.recipientName || defaultRecipient,
      primaryPhone: prev.primaryPhone || user.phone || '',
      needTaxInvoice: isWorkshop ? true : prev.needTaxInvoice,
    }));

    setPaymentDraft((prev) => ({
      ...prev,
      channel: isWorkshop ? 'workshop_credit' : prev.channel,
      walletPhone: prev.walletPhone || user.phone || '',
      bankSenderName: prev.bankSenderName || defaultRecipient,
    }));
  }, [user, workshop, isWorkshop, setBuyerMode]);

  const {
    orderShippingFeeYer,
    vatAmountYer,
    grandTotalYer,
    storeNamesLabel,
    selectedLineItems,
    financialTotals,
    buyerContext,
  } = useMemo(() => {
    const selectedGov =
      YEMEN_GOVERNORATES.find((g) => g.id === orderDraft.governorateId) ??
      YEMEN_GOVERNORATES[0];

    const activeStoresCount = Math.max(
      1,
      storeBreakdowns.length || storeGroups.length
    );

    const computedShipping =
      orderDraft.deliveryMethod === 'store_pickup'
        ? 0
        : subTotal >= 50000 && selectedGov.isMainHub
        ? 0
        : selectedGov.shippingFeeYer * activeStoresCount;

    const effectiveShipping =
      stage === 'cart' ? shippingTotal : computedShipping;
    const vat = Math.round(subTotal * 0.05);
    const grand = subTotal + effectiveShipping + vat;

    const names =
      storeBreakdowns.length > 0
        ? storeBreakdowns.map((s) => s.storeName).join(' • ')
        : storeGroups[0]?.store.storeName || 'متجر غيار المعتمد';

    const itemsList: CheckoutLineItemSummary[] = storeGroups.flatMap((group) =>
      group.items
        .filter((item) => item.isSelected)
        .map((item) => {
          const unitPrice =
            isWorkshop && item.b2bUnitPriceYer
              ? item.b2bUnitPriceYer
              : item.currentUnitPriceYer;

          return {
            cartItemId: item.id,
            inventoryId:
              (item as { inventoryId?: string | number | null }).inventoryId ??
              null,
            storeId: group.store.storeId,
            storeName: group.store.storeName,
            partName: item.partName,
            oemNumber: item.oemNumber,
            quantity: item.quantity,
            unitPriceYer: unitPrice,
            lineTotalYer: unitPrice * item.quantity,
            isFitmentVerified: Boolean(item.isFitmentVerified),
          };
        })
    );

    const totals: CheckoutFinancialTotals = {
      selectedUnitsCount: selectedCount,
      storesCount: activeStoresCount,
      subTotalYer: subTotal,
      b2bSavingsYer: b2bSavings,
      shippingFeeYer: effectiveShipping,
      vatAmountYer: vat,
      grandTotalYer: grand,
    };
      const buyer: CheckoutBuyerContext = {
      userId: user?.id ?? null,
      fullName: user?.full_name || orderDraft.recipientName,
      phone: user?.phone || orderDraft.primaryPhone,
      isWorkshop,
      workshopId: workshop?.id ?? null,
      workshopName: workshop?.workshop_name ?? null,
      cartType,
    };

    return {
      orderShippingFeeYer: effectiveShipping,
      vatAmountYer: vat,
      grandTotalYer: grand,
      storeNamesLabel: names,
      selectedLineItems: itemsList,
      financialTotals: totals,
      buyerContext: buyer,
    };
  }, [
    orderDraft,
    stage,
    shippingTotal,
    subTotal,
    b2bSavings,
    selectedCount,
    storeBreakdowns,
    storeGroups,
    isWorkshop,
    user,
    workshop,
    cartType,
  ]);

  const handleStartCreateOrder = () => {
    if (selectedCount === 0) return;
    setOrderErrors({});
    setStage('create_order');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleTryOpenPaymentModal = () => {
    const nextErrors: Record<string, string> = {};
    const phoneRegex = /^(77|78|71|73|70)\d{7}$/;

    if (!orderDraft.recipientName.trim()) {
      nextErrors.recipientName = isWorkshop
        ? 'يرجى إدخال اسم الورشة'
        : 'يرجى إدخال اسم المستلم';
    } else if (
      orderDraft.deliveryMethod === 'intercity_cargo' &&
      orderDraft.recipientName.trim().split(/\s+/).length < 3
    ) {
      nextErrors.recipientName =
        'يرجى إدخال الاسم الثلاثي أو الرباعي الكامل لمكتب النقل';
    }

    if (!phoneRegex.test(orderDraft.primaryPhone.trim())) {
      nextErrors.primaryPhone = 'أدخل رقم جوال يمني صحيح (9 أرقام)';
    }

    if (
      orderDraft.deliveryMethod !== 'store_pickup' &&
      !orderDraft.nearestLandmark.trim()
    ) {
      nextErrors.nearestLandmark = 'أدخل أقرب معلم بارز أو فرع الاستلام';
    }

    if (
      orderDraft.deliveryMethod === 'store_pickup' &&
      orderDraft.isDelegatePickup
    ) {
      if (!orderDraft.delegateName.trim()) {
        nextErrors.delegateName = 'أدخل اسم المفوّض';
      }
      if (!phoneRegex.test(orderDraft.delegatePhone.trim())) {
        nextErrors.delegatePhone = 'أدخل رقم جوال المفوّض الصحيح';
      }
    }

    setOrderErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPaymentDraft((prev) => ({
      ...prev,
      walletPhone: prev.walletPhone || orderDraft.primaryPhone,
      payNowAmountYer: prev.isSplitPayment
        ? Math.round(grandTotalYer / 2)
        : grandTotalYer,
    }));
    setIsPaymentModalOpen(true);
  };

 const handleCompleteCheckoutFromModal = async (
  completePayload: UnifiedCheckoutPayload
): Promise<ExecutedOrderResult> => {
  const result = await CheckoutExecutionService.executeUnifiedCheckout(
    completePayload
  );
  return result;
};
const {fetchCart}=useCartPage();
// 2. في CartPage (src/app/(public)/cart/page.tsx):
const handleOrderSuccessReturnToCart = async () => {
  setIsPaymentModalOpen(false);
  setStage('cart');
  if (typeof fetchCart === 'function') {
    await fetchCart();
  }
  router.replace('/cart');
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};  

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#F8FAFC] pb-28 lg:pb-14 pt-4 sm:pt-6"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-6">
        <CartHeaderHero
          activeItemsCount={totalActiveUnits}
          storesCount={storeGroups.length}
          cartType={cartType}
          onCartTypeChange={(nextType) => {
            setCartType(nextType);
            setStage('cart');
          }}
          buyerMode={buyerMode}
          onBuyerModeChange={setBuyerMode}
        />

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-8 space-y-4">
              <div className="h-56 bg-white rounded-2xl border border-slate-200/80" />
              <div className="h-56 bg-white rounded-2xl border border-slate-200/80" />
            </div>
            <div className="lg:col-span-4">
              <div className="h-96 bg-white rounded-3xl border border-slate-200/80" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-5">
              {stage === 'create_order' ? (
                <YemenCreateOrderPanel
                  isWorkshop={isWorkshop}
                  workshopName={workshop?.workshop_name}
                  orderDraft={orderDraft}
                  onChange={(patch) => {
                    setOrderDraft((prev) => ({ ...prev, ...patch }));
                    setOrderErrors({});
                  }}
                  errors={orderErrors}
                  onBackToCart={() => setStage('cart')}
                />
              ) : (
                <>
                  {storeGroups.length === 0 ? (
                    <section className="bg-white rounded-3xl border border-slate-200/90 p-10 sm:p-14 text-center shadow-2xs">
                      <div className="w-20 h-20 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                        <ShoppingBag className="w-10 h-10" />
                      </div>
                      <h2 className="text-xl font-black text-[#0F172A] mb-2">
                        {cartType === 'express_checkout'
                          ? 'لا توجد قطع في الشراء الفوري حالياً'
                          : 'سلة المشتريات فارغة'}
                      </h2>
                      <p className="text-sm font-bold text-slate-500 max-w-md mx-auto mb-6">
                        تصفح قطع الغيار الأصلية والبديلة المتوافقة مع سيارتك
                        وأضفها للسلة لمقارنة الشحن وإتمام الطلب بفاتورة واحدة.
                      </p>
                      <Link
                        href="/"
                        className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-[#0057FF] hover:bg-blue-700 text-white font-black text-sm shadow-lg shadow-blue-500/20 transition-all"
                      >
                        <ArrowRight className="w-4 h-4" />
                        <span>تصفح قطع الغيار الآن</span>
                      </Link>
                    </section>
                  ) : (
                    storeGroups.map((group) => (
                      <StoreCartGroup
                        key={`store-${group.store.storeId}`}
                        store={group.store}
                        items={group.items}
                        buyerMode={buyerMode}
                        onToggleStoreSelect={handleToggleStoreSelect}
                        onToggleItemSelect={handleToggleItemSelect}
                        onUpdateQty={handleUpdateQty}
                        onSaveForLater={handleSaveForLater}
                        onRemove={handleRemoveItem}
                      />
                    ))
                  )}

                  <SavedForLaterSection
                    items={savedItems}
                    buyerMode={buyerMode}
                    onMoveToCart={handleMoveToCart}
                    onRemove={handleRemoveItem}
                  />
                </>
              )}
            </div>

            <div className="lg:col-span-4">
              {stage === 'cart' ? (
                <CartOrderSummary
                  selectedCount={selectedCount}
                  buyerMode={buyerMode}
                  subTotal={subTotal}
                  b2bSavings={b2bSavings}
                  shippingTotal={shippingTotal}
                  storeBreakdowns={storeBreakdowns}
                  onProceedCheckout={handleStartCreateOrder}
                />
              ) : (
                <OrderDetailsSummaryCard
                  isWorkshop={isWorkshop}
                  selectedUnitsCount={selectedCount}
                  storesCount={storeBreakdowns.length || storeGroups.length}
                  storeName={storeNamesLabel}
                  subTotalYer={subTotal}
                  b2bSavingsYer={b2bSavings}
                  shippingFeeYer={orderShippingFeeYer}
                  vatAmountYer={vatAmountYer}
                  grandTotalYer={grandTotalYer}
                  orderDraft={orderDraft}
                  onOpenPaymentModal={handleTryOpenPaymentModal}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* المكون الأخير: يستقبل كل المصادر ويجمعها في كتلة واحدة مكتملة لحظة كلمة السر */}
     <YemenPaymentModal
  isOpen={isPaymentModalOpen}
  onClose={() => setIsPaymentModalOpen(false)}
  buyerContext={buyerContext}
  orderDraft={orderDraft}
  items={selectedLineItems}
  financialSummary={financialTotals}
  payment={paymentDraft}
  onPaymentChange={(patch) =>
    setPaymentDraft((prev) => ({ ...prev, ...patch }))
  }
  onCompleteCheckout={handleCompleteCheckoutFromModal}
  onReturnToEmptyCart={handleOrderSuccessReturnToCart}
/>
    </main>
  );
}