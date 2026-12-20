'use client';

import React, { useState, useMemo } from 'react';
import { SalesTabType, TimeRangeType } from '../../../features/sales/types';
import {
  SALES_STATS_MOCK,
  SALES_CHART_DATA_MOCK,
  CHANNEL_PERFORMANCE_MOCK,
  PAYMENT_GATEWAYS_MOCK,
  SALES_INVOICES_MOCK,
} from '../../../features/sales/data/sales.mock';
import { SalesSubHeader } from '../../../features/sales/components/SalesSubHeader';
import { SalesStatsGrid } from '../../../features/sales/components/SalesStatCard';
import { SalesRevenueChart } from '../../../features/sales/components/SalesRevenueChart';
import { SalesChannelsCard } from '../../../features/sales/components/SalesChannelsCard';
import { SalesFilterBar } from '../../../features/sales/components/SalesFilterBar';
import { SalesInvoicesTable } from '../../../features/sales/components/SalesInvoicesTable';

export default function SellerSalesPage() {
  const [activeTab, setActiveTab] = useState<SalesTabType>('overview');
  const [timeRange, setTimeRange] = useState<TimeRangeType>('month');

  // حالات الفلترة التفاعلية للفواتير
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChannel, setSelectedChannel] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // تصفية الفواتير بشكل لحظي
  const filteredInvoices = useMemo(() => {
    return SALES_INVOICES_MOCK.filter((inv) => {
      const matchesSearch =
        inv.invoiceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.customerName.includes(searchQuery);

      const matchesChannel =
        selectedChannel === 'ALL' || inv.channel === selectedChannel;

      const matchesCategory =
        selectedCategory === 'ALL' || inv.partCategory === selectedCategory;

      const matchesQuoteTab =
        activeTab !== 'quotes-conversion' ||
        inv.channel === 'تسعيرة شاصي (Quote)';

      return (
        matchesSearch &&
        matchesChannel &&
        matchesCategory &&
        matchesQuoteTab
      );
    });
  }, [searchQuery, selectedChannel, selectedCategory, activeTab]);

  return (
    <div className="space-y-5 max-w-[1400px] mx-auto pb-6" dir="rtl">
      
     
      {/* 2. شريط التبويبات الكبسولية وأدوات التحكم الزمنية */}
      <SalesSubHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
      />

      {/* 3. بطاقات المؤشرات المالية الأربعة (تظهر دائماً في الأعلى) */}
      <SalesStatsGrid stats={SALES_STATS_MOCK} />

      {/* 4. الرسوم البيانية وتحليل القنوات (تظهر في تبويب التحليلات الشاملة) */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 animate-in fade-in duration-300">
          <div className="lg:col-span-7">
            <SalesRevenueChart data={SALES_CHART_DATA_MOCK} />
          </div>
          <div className="lg:col-span-5">
            <SalesChannelsCard
              channels={CHANNEL_PERFORMANCE_MOCK}
              gateways={PAYMENT_GATEWAYS_MOCK}
            />
          </div>
        </div>
      )}

      {/* 5. شريط الفلترة وجدول الفواتير التفصيلي */}
      <div className="space-y-4">
        <SalesFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedChannel={selectedChannel}
          onChannelChange={setSelectedChannel}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        <SalesInvoicesTable invoices={filteredInvoices} />
      </div>

    </div>
  );
}