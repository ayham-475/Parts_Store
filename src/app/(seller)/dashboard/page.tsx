'use client';

import React from 'react';
import { KpiStatsGrid } from '../../../features/seller/dashboard/components/KpiStatsGrid';
import { SalesAnalyticsChart } from '../../../features/seller/dashboard/components/SalesAnalyticsChart';
import { OrderStatusDonut } from '../../../features/seller/dashboard/components/OrderStatusDonut';
import { RecentOrdersTable } from '../../../features/seller/dashboard/components/RecentOrdersTable';
import { LowStockAlertCard } from '../../../features/seller/dashboard/components/LowStockAlertCard';
import { PendingReceiptsCard } from '../../../features/seller/dashboard/components/PendingReceiptsCard';

export default function DashboardPage() {
  return (
    <div
      dir="rtl"
      className="min-h-full flex-1 bg-[#F5F7F8] flex flex-col pb-24 lg:pb-8"
    >
      {/* الشريط العلوي */}

      {/* محتوى لوحة التحكم */}
      <main className="p-4 sm:p-6 lg:p-7 space-y-5 max-w-[1800px] w-full mx-auto">
        {/* الصف 1: بطاقات المؤشرات الأربع */}
        <KpiStatsGrid />

        {/* الصف 2: التحليلات (المنحنى 8 أعمدة + الدائري 4 أعمدة) */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-8">
            <SalesAnalyticsChart />
          </div>
          <div className="xl:col-span-4">
            <OrderStatusDonut />
          </div>
        </section>

        {/* الصف 3: التشغيل اليومي (جدول الطلبات 8 أعمدة + بطاقتا التنبيهات والإيصالات 4 أعمدة) */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-8">
            <RecentOrdersTable />
          </div>
          <div className="xl:col-span-4 flex flex-col gap-5">
            <LowStockAlertCard />
            <PendingReceiptsCard />
          </div>
        </section>
      </main>
    </div>
  );
}