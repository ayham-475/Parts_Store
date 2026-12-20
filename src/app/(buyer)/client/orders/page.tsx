'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Package } from 'lucide-react';
import StorefrontHeader from '../../../../Components/shared/StorefrontHeader';
// import { Footer } from '../../../../Components/layout/Footer';
import { INITIAL_BUYER_ORDERS } from '../../../../features/buyer/buyer-home/client/orders/data/mockBuyerOrders';
import {
  BuyerOrderFilterTab,
  BuyerOrderLineItem,
  BuyerReturnSubmission,
  BuyerUnifiedOrder,
  BuyerVendorSubOrder,
} from '../../../../features/buyer/buyer-home/client/orders/buyerOrders.types';
import BuyerOrdersStatsBar from '../../../../features/buyer/buyer-home/client/orders/components/BuyerOrdersStatsBar';
import UnifiedOrderCard from '../../../../features/buyer/buyer-home/client/orders/components/UnifiedOrderCard';
import ReturnRequestModal from '../../../../features/buyer/buyer-home/client/orders/components/ReturnRequestModal';
export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<BuyerUnifiedOrder[]>(INITIAL_BUYER_ORDERS);
  const [activeTab, setActiveTab] = useState<BuyerOrderFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [returnContext, setReturnContext] = useState<{
    orderId: string;
    subOrder: BuyerVendorSubOrder;
    item: BuyerOrderLineItem;
  } | null>(null);

  const stats = useMemo(() => {
    let activeShipmentsCount = 0;
    let deliveredOrdersCount = 0;
    let totalSpentYer = 0;

    for (const ord of orders) {
      totalSpentYer += ord.grandTotalYer;
      const allDelivered =
        ord.subOrders.length > 0 &&
        ord.subOrders.every((s) => s.vendorStatus === 'delivered');
      if (allDelivered) deliveredOrdersCount += 1;

      for (const sub of ord.subOrders) {
        if (
          sub.vendorStatus === 'preparing' ||
          sub.vendorStatus === 'shipped' ||
          sub.vendorStatus === 'awaiting_payment'
        ) {
          activeShipmentsCount += 1;
        }
      }
    }

    return {
      totalOrdersCount: orders.length,
      activeShipmentsCount,
      deliveredOrdersCount,
      totalSpentYer,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return orders.filter((ord) => {
      const matchesTab =
        activeTab === 'all' ||
        ord.subOrders.some((sub) => {
          if (activeTab === 'active') {
            return (
              sub.vendorStatus === 'preparing' ||
              sub.vendorStatus === 'awaiting_payment'
            );
          }
          if (activeTab === 'shipped') return sub.vendorStatus === 'shipped';
          if (activeTab === 'delivered') return sub.vendorStatus === 'delivered';
          if (activeTab === 'cancelled') return sub.vendorStatus === 'cancelled';
          return true;
        });

      if (!matchesTab) return false;
      if (!q) return true;

      const inOrder =
        ord.orderNumber.toLowerCase().includes(q) ||
        ord.pickupVerificationCode.toLowerCase().includes(q);

      const inSubOrders = ord.subOrders.some(
        (sub) =>
          sub.storeName.toLowerCase().includes(q) ||
          sub.trackingNumber.toLowerCase().includes(q) ||
          sub.items.some(
            (it) =>
              it.partName.toLowerCase().includes(q) ||
              it.oemNumber.toLowerCase().includes(q) ||
              it.securitySealCode.toLowerCase().includes(q)
          )
      );

      return inOrder || inSubOrders;
    });
  }, [orders, activeTab, searchQuery]);

  const handleConfirmSubOrderDelivery = (
    orderId: string,
    subOrderId: string
  ) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          subOrders: ord.subOrders.map((sub) =>
            sub.id === subOrderId
              ? {
                  ...sub,
                  vendorStatus: 'delivered',
                  estimatedDeliveryText: 'تم تأكيد الاستلام من العميل',
                }
              : sub
          ),
        };
      })
    );
  };

  const handleSubmitReturn = (payload: BuyerReturnSubmission) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== payload.orderId) return ord;
        return {
          ...ord,
          subOrders: ord.subOrders.map((sub) => {
            if (sub.id !== payload.subOrderId) return sub;
            return {
              ...sub,
              items: sub.items.map((it) =>
                it.id === payload.itemId
                  ? {
                      ...it,
                      returnedQty: payload.returnQty,
                      returnStatusLabel: payload.sealIntact
                        ? `قيد المراجعة (${payload.returnQty} قطعة)`
                        : 'قيد الفحص — ختم غير سليم',
                    }
                  : it
              ),
            };
          }),
        };
      })
    );
  };

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-slate-50">
      <StorefrontHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* ترويسة الصفحة */}
        <section className="rounded-3xl bg-[#0A1128] text-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#FDE047] text-[#0A1128] flex items-center justify-center shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black">
                طلباتي وتتبع الشحنات
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                متابعة الفواتير الموحدة، حالات شحن كل متجر، أرقام البوليصات، ورموز الأمان
              </p>
            </div>
          </div>

          <Link
            href="/search"
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#FDE047] text-xs font-black px-4 py-2.5 transition self-start sm:self-auto"
          >
            <ArrowRight className="w-4 h-4" />
            <span>متابعة التسوق</span>
          </Link>
        </section>

        {/* الإحصائيات والبحث والفلترة */}
        <BuyerOrdersStatsBar
          totalOrdersCount={stats.totalOrdersCount}
          activeShipmentsCount={stats.activeShipmentsCount}
          deliveredOrdersCount={stats.deliveredOrdersCount}
          totalSpentYer={stats.totalSpentYer}
          activeTab={activeTab}
          searchQuery={searchQuery}
          onSelectTab={setActiveTab}
          onSearchChange={setSearchQuery}
        />

        {/* قائمة الفواتير الموحدة */}
        {filteredOrders.length > 0 ? (
          <div className="space-y-5">
            {filteredOrders.map((order) => (
              <UnifiedOrderCard
                key={order.id}
                order={order}
                onConfirmSubOrderDelivery={handleConfirmSubOrderDelivery}
                onOpenReturnModal={(orderId, subOrder, item) =>
                  setReturnContext({ orderId, subOrder, item })
                }
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center space-y-3">
            <Package className="w-12 h-12 text-slate-300 mx-auto" />
            <h2 className="text-base font-black text-slate-900">
              لا توجد طلبات مطابقة للبحث أو التصفية الحالية
            </h2>
            <p className="text-xs text-slate-500">
              جرّب تغيير الفلتر أو مسح عبارة البحث لعرض جميع طلباتك.
            </p>
          </div>
        )}
      </main>


      <ReturnRequestModal
        context={returnContext}
        onClose={() => setReturnContext(null)}
        onSubmitReturn={handleSubmitReturn}
      />
    </div>
  );
}