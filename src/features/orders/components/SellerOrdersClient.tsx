'use client';

import React, { useEffect, useState, useContext } from 'react';
import { Download } from 'lucide-react';
import { OrdersDashboard } from '../../../features/orders/components/OrderFilters';
import {
  orderService,
  EnrichedSellerOrder,
} from '../../../features/orders/services/order.service';
import { StoreDataContext } from '../../../Hooks/UseContext/useMerchantStore';

export default function SellerOrdersClient() {
  const { store } = useContext(StoreDataContext);

  const [orders, setOrders] = useState<EnrichedSellerOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!store?.id) return;

    let isCancelled = false;

    const fetchOrders = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const data = await orderService.getSellerOrders(store.id);
        if (!isCancelled) {
          setOrders(data);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(
            err instanceof Error ? err.message : 'فشل في تحميل الطلبات'
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isCancelled = true;
    };
  }, [store?.id]);

  if (!store || isLoading) {
    return (
      <div
        className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-6"
        dir="rtl"
      >
        <p className="text-sm font-bold text-slate-500">
          جاري تحميل الطلبات...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-6"
        dir="rtl"
      >
        <p className="text-sm font-bold text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div
      className="space-y-4 sm:space-y-5 max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-3 sm:pt-5 pb-24 lg:pb-8"
      dir="rtl"
    >
      {/* الترويسة العلوية المتجاوبة */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0F172A] leading-tight">
            إدارة الطلبات
          </h1>
          <p className="text-xs sm:text-sm font-bold text-slate-500 mt-0.5 sm:mt-1">
            متابعة وتجهيز كافة طلبات الشراء الواردة لمتجرك
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center justify-center gap-2 h-10 sm:h-11 px-3.5 sm:px-4 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-extrabold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-2xs active:scale-[0.98] shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 text-blue-600" />
          <span>
            <span className="sm:hidden">تصدير</span>
            <span className="hidden sm:inline">تصدير الطلبات للطباعة</span>
          </span>
        </button>
      </div>

      {/* لوحة الطلبات المتكاملة (تحسب الإحصائيات تلقائياً من initialOrders) */}
      <OrdersDashboard initialOrders={orders} />
    </div>
  );
}