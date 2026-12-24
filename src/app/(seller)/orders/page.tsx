'use client';

import React, { useMemo, useState } from 'react';
import {
  ORDERS_MOCK_DATA,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  exportRowsToCsv,
  isOrderFitmentVerified,
  type DeliveryMethod,
  type OrderPaymentStatus,
  type OrderStatus,
  type PaymentMethod,
} from '../../../features/orders/ordersMockData';
import { OrdersKpiCards } from '../../../features/orders/components/OrdersKpiCards';
import {
  OrdersFilterBar,
  type FitmentFilter,
  type OrderSortKey,
  type OrderStatusTab,
} from '../../../features/orders/components/OrdersFilterBar';
import { OrdersTableAndCards } from '../../../features/orders/components/OrdersTableAndCards';

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState<OrderStatusTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<
    'all' | OrderPaymentStatus
  >('all');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<
    'all' | PaymentMethod
  >('all');
  const [deliveryMethodFilter, setDeliveryMethodFilter] = useState<
    'all' | DeliveryMethod
  >('all');
  const [fitmentFilter, setFitmentFilter] = useState<FitmentFilter>('all');
  const [driverFilter, setDriverFilter] = useState('all');
  const [sortKey, setSortKey] = useState<OrderSortKey>('newest');

  // عدادات التبويبات الحية
  const tabCounts = useMemo(() => {
    const counts: Record<OrderStatusTab, number> = {
      all: ORDERS_MOCK_DATA.length,
      pending: 0,
      confirmed: 0,
      processing: 0,
      ready_to_ship: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      partially_returned: 0,
      returned: 0,
    };
    for (const order of ORDERS_MOCK_DATA) {
      counts[order.orderStatus] = (counts[order.orderStatus] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = ORDERS_MOCK_DATA.filter((order) => {
      if (activeTab !== 'all' && order.orderStatus !== activeTab) return false;
      if (
        paymentStatusFilter !== 'all' &&
        order.paymentStatus !== paymentStatusFilter
      ) {
        return false;
      }
      if (
        paymentMethodFilter !== 'all' &&
        order.payment.paymentMethod !== paymentMethodFilter
      ) {
        return false;
      }
      if (
        deliveryMethodFilter !== 'all' &&
        order.deliveryMethod !== deliveryMethodFilter
      ) {
        return false;
      }
      if (fitmentFilter !== 'all') {
        const ok = isOrderFitmentVerified(order);
        if (fitmentFilter === 'verified' && !ok) return false;
        if (fitmentFilter === 'checking' && ok) return false;
      }
      if (driverFilter === 'unassigned' && order.assignedDriverId) return false;
      if (
        driverFilter !== 'all' &&
        driverFilter !== 'unassigned' &&
        order.assignedDriverId !== driverFilter
      ) {
        return false;
      }
      if (q) {
        const oemText = order.items
          .map((i) => `${i.partNumberSnapshot} ${i.productNameSnapshot}`)
          .join(' ');
        const haystack = `${order.orderNumber} ${order.customerName} ${order.customerPhone} ${order.vehicleLabel} ${oemText}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortKey === 'oldest') return a.placedAtTimestamp - b.placedAtTimestamp;
      if (sortKey === 'amount_desc') return b.grandTotalYer - a.grandTotalYer;
      if (sortKey === 'amount_asc') return a.grandTotalYer - b.grandTotalYer;
      return b.placedAtTimestamp - a.placedAtTimestamp;
    });
  }, [
    activeTab,
    searchQuery,
    paymentStatusFilter,
    paymentMethodFilter,
    deliveryMethodFilter,
    fitmentFilter,
    driverFilter,
    sortKey,
  ]);

  const hasActiveFilters =
    activeTab !== 'all' ||
    searchQuery.trim() !== '' ||
    paymentStatusFilter !== 'all' ||
    paymentMethodFilter !== 'all' ||
    deliveryMethodFilter !== 'all' ||
    fitmentFilter !== 'all' ||
    driverFilter !== 'all';

  const resetFilters = () => {
    setActiveTab('all');
    setSearchQuery('');
    setPaymentStatusFilter('all');
    setPaymentMethodFilter('all');
    setDeliveryMethodFilter('all');
    setFitmentFilter('all');
    setDriverFilter('all');
    setSortKey('newest');
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      'orders-report.csv',
      ['رقم الطلب', 'التاريخ', 'العميل', 'الهاتف', 'السيارة', 'الإجمالي (ر.ي)', 'طريقة الدفع', 'التوافق', 'الحالة'],
      filteredOrders.map((o) => [
        o.orderNumber,
        o.placedAt,
        o.customerName,
        o.customerPhone,
        o.vehicleLabel,
        o.grandTotalYer,
        PAYMENT_METHOD_LABELS[o.payment.paymentMethod],
        isOrderFitmentVerified(o) ? 'تم التحقق' : 'قيد الفحص',
        ORDER_STATUS_META[o.orderStatus as OrderStatus].label,
      ])
    );
  };

  return (
    <div
      dir="rtl"
      className="min-h-full flex-1 bg-[#F5F7F8] flex flex-col pb-24 lg:pb-8"
    >
      <main className="p-4 sm:p-6 lg:p-7 space-y-5 max-w-[1600px] w-full mx-auto">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-black text-[#0F172A]">
            إدارة الطلبات
          </h1>
          <p className="text-[12.5px] text-slate-500 font-medium mt-0.5">
            متابعة دورة حياة الطلبات، تأكيد توافق القطع، مراجعة إيصالات التحويل وتعيين المناديب
          </p>
        </div>

        <OrdersKpiCards orders={ORDERS_MOCK_DATA} />

        <OrdersFilterBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          tabCounts={tabCounts}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          paymentStatusFilter={paymentStatusFilter}
          onPaymentStatusChange={setPaymentStatusFilter}
          paymentMethodFilter={paymentMethodFilter}
          onPaymentMethodChange={setPaymentMethodFilter}
          deliveryMethodFilter={deliveryMethodFilter}
          onDeliveryMethodChange={setDeliveryMethodFilter}
          fitmentFilter={fitmentFilter}
          onFitmentFilterChange={setFitmentFilter}
          driverFilter={driverFilter}
          onDriverFilterChange={setDriverFilter}
          sortKey={sortKey}
          onSortKeyChange={setSortKey}
          onExportCsv={handleExportCsv}
          onResetFilters={resetFilters}
          hasActiveFilters={hasActiveFilters}
        />

        <OrdersTableAndCards
          orders={filteredOrders}
          totalCount={ORDERS_MOCK_DATA.length}
          onResetFilters={resetFilters}
        />
      </main>
    </div>
  );
}