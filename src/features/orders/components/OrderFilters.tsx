'use client';

import React, { useState, useMemo } from 'react';
import { ChevronDown, ArrowUpDown, X, Search } from 'lucide-react';
import { OrdersTable } from './OrdersTable';
import { OrderStatCard } from './OrderStatCard';
import { OrderStats } from '../types';
import { EnrichedSellerOrder } from '../services/order.service';

interface OrdersDashboardProps {
  initialOrders: EnrichedSellerOrder[];
  stats?: OrderStats;
}

export const OrdersDashboard = ({
  initialOrders,
  stats,
}: OrdersDashboardProps) => {
  // حساب الإحصائيات تلقائياً من الحالات الفعلية في vendor_sub_orders
const computedStats = useMemo<OrderStats>(() => {
    if (stats) return stats;
    return {
      total: initialOrders.length,
      new: initialOrders.filter((o) => o.vendor_status === 'awaiting_payment')
        .length,
      processing: initialOrders.filter((o) => o.vendor_status === 'preparing')
        .length,
      ready: initialOrders.filter((o) => o.vendor_status === 'shipped').length,
      completed: initialOrders.filter((o) => o.vendor_status === 'delivered')
        .length,
    };
  }, [initialOrders, stats]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    delivery: 'all',
    paymentMethod: 'all',
  });
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // محرك الفلترة والبحث الفوري
  const filteredOrders = useMemo(() => {
    let result = [...initialOrders];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter((o) => {
        const orderNumber = (o.customerOrder?.order_number || '').toLowerCase();
        const trackingNumber = (o.tracking_number || '').toLowerCase();
        const recipientName = (
          o.customerOrder?.recipient_name || ''
        ).toLowerCase();
        const phone = o.customerOrder?.primary_phone || '';
        const fullAddress = `${o.customerOrder?.governorate || ''} ${
          o.customerOrder?.district || ''
        } ${o.customerOrder?.nearest_landmark || ''}`.toLowerCase();

        return (
          orderNumber.includes(q) ||
          trackingNumber.includes(q) ||
          recipientName.includes(q) ||
          phone.includes(q) ||
          fullAddress.includes(q)
        );
      });
    }

    if (filters.status !== 'all') {
      result = result.filter((o) => o.vendor_status === filters.status);
    }

    if (filters.delivery !== 'all') {
      result = result.filter(
        (o) => o.customerOrder?.delivery_method === filters.delivery
      );
    }

    if (filters.paymentMethod !== 'all') {
      result = result.filter(
        (o) => o.customerOrder?.payment_method === filters.paymentMethod
      );
    }

    result.sort((a, b) => {
      const tA = new Date(a.created_at).getTime();
      const tB = new Date(b.created_at).getTime();
      return sortOrder === 'desc' ? tB - tA : tA - tB;
    });

    return result;
  }, [initialOrders, searchQuery, filters, sortOrder]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    Object.values(filters).some((val) => val !== 'all');

  const clearFilters = () => {
    setSearchQuery('');
    setFilters({ status: 'all', delivery: 'all', paymentMethod: 'all' });
  };

  return (
    <div className="space-y-4 sm:space-y-5" dir="rtl">
      {/* 1. بطاقات الإحصائيات التفاعلية */}
      <div className="flex sm:grid sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5 overflow-x-auto pb-1 sm:pb-0 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <OrderStatCard
          title="جميع الطلبات"
          value={computedStats.total}
          unit="طلب"
          percentage="100%"
          subtext="عرض الكل"
          isActive={filters.status === 'all'}
          borderColor="border-blue-500"
          dotColor="bg-blue-500"
          onClick={() => setFilters({ ...filters, status: 'all' })}
        />
        <OrderStatCard
          title="بانتظار الدفع"
          value={computedStats.new}
          unit="طلب"
          subBadge={{
            label: 'مراجعة السند',
            bg: 'bg-amber-50',
            text: 'text-amber-600',
          }}
          isActive={filters.status === 'awaiting_payment'}
          borderColor="border-amber-500"
          dotColor="bg-amber-500"
          onClick={() => setFilters({ ...filters, status: 'awaiting_payment' })}
        />
        <OrderStatCard
          title="قيد التجهيز"
          value={computedStats.processing}
          unit="طلب"
          subBadge={{
            label: 'جاري التحضير',
            bg: 'bg-orange-50',
            text: 'text-orange-600',
          }}
          isActive={filters.status === 'preparing'}
          borderColor="border-orange-500"
          dotColor="bg-orange-500"
          onClick={() => setFilters({ ...filters, status: 'preparing' })}
        />
        <OrderStatCard
          title="تم الشحن"
          value={computedStats.ready}
          unit="طلب"
          subBadge={{
            label: 'مع المندوب / الناقل',
            bg: 'bg-purple-50',
            text: 'text-purple-600',
          }}
          isActive={filters.status === 'shipped'}
          borderColor="border-purple-500"
          dotColor="bg-purple-500"
          onClick={() => setFilters({ ...filters, status: 'shipped' })}
        />
        <OrderStatCard
          title="طلبات مكتملة"
          value={computedStats.completed}
          unit="طلب"
          subBadge={{
            label: 'تم التسليم',
            bg: 'bg-emerald-50',
            text: 'text-emerald-600',
          }}
          isActive={filters.status === 'delivered'}
          borderColor="border-emerald-500"
          dotColor="bg-emerald-500"
          onClick={() => setFilters({ ...filters, status: 'delivered' })}
        />
      </div>

      {/* 2. شريط البحث والفلاتر المدمج */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-4 shadow-2xs space-y-3 lg:space-y-0 lg:flex lg:items-center lg:justify-between lg:gap-3">
        <div className="relative w-full lg:w-[270px] shrink-0">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث برقم الطلب، البوليصة، المستلم أو الهاتف..."
            className="w-full h-10 pr-9 pl-8 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0057FF] outline-none transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="مسح البحث"
              className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center absolute left-2 top-2.5 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 flex-1 lg:justify-end">
          <FilterSelect
            label="الحالة"
            options={[
              { label: 'كل الحالات', value: 'all' },
              { label: 'بانتظار الدفع', value: 'awaiting_payment' },
              { label: 'قيد التجهيز', value: 'preparing' },
              { label: 'تم الشحن', value: 'shipped' },
              { label: 'مكتمل (تم التسليم)', value: 'delivered' },
              { label: 'ملغي', value: 'cancelled' },
            ]}
            value={filters.status}
            onChange={(val) => setFilters({ ...filters, status: val })}
          />

          <FilterSelect
            label="الاستلام"
            options={[
              { label: 'كل طرق الاستلام', value: 'all' },
              { label: 'مندوب داخل المدينة', value: 'city_courier' },
              { label: 'شحن للمحافظات', value: 'intercity_cargo' },
              { label: 'استلام من المتجر', value: 'store_pickup' },
            ]}
            value={filters.delivery}
            onChange={(val) => setFilters({ ...filters, delivery: val })}
          />

          <FilterSelect
            label="الدفع"
            options={[
              { label: 'كل وسائل الدفع', value: 'all' },
              { label: 'محفظة جوالي', value: 'jawali' },
              { label: 'محفظة ون كاش', value: 'onecash' },
              { label: 'محفظة فلوسك', value: 'floosak' },
              { label: 'محفظتي', value: 'mahfazati' },
              { label: 'إيداع بنك الكريمي', value: 'kuraimi_deposit' },
              { label: 'نقداً عند الاستلام', value: 'cod' },
              { label: 'آجل الورش (B2B)', value: 'workshop_credit' },
            ]}
            value={filters.paymentMethod}
            onChange={(val) => setFilters({ ...filters, paymentMethod: val })}
          />

          <button
            type="button"
            onClick={() =>
              setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')
            }
            className={`h-10 flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-extrabold transition-colors border cursor-pointer ${
              sortOrder === 'asc'
                ? 'bg-[#0057FF] text-white border-[#0057FF]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>{sortOrder === 'asc' ? 'الأقدم' : 'الأحدث'}</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="col-span-2 sm:col-span-1 h-10 flex items-center justify-center gap-1 px-3 text-xs font-black text-red-600 bg-red-50 border border-red-100 rounded-xl hover:bg-red-100 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>مسح الكل</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. عرض الطلبات المتجاوب */}
      <OrdersTable
        orders={filteredOrders}
        totalOrdersCount={initialOrders.length}
        onResetFilters={hasActiveFilters ? clearFilters : undefined}
      />
    </div>
  );
};

interface FilterOption {
  label: string;
  value: string;
}

interface FilterSelectProps {
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (val: string) => void;
}

const FilterSelect = ({
  label,
  options,
  value,
  onChange,
}: FilterSelectProps) => (
  <div className="relative">
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-10 appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 text-xs font-extrabold text-[#0F172A] outline-none focus:bg-white focus:border-[#0057FF] sm:min-w-[135px] cursor-pointer transition-colors"
    >
      {options.map((opt, i) => (
        <option key={i} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3 pointer-events-none" />
  </div>
);