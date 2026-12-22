'use client';

import React, { useMemo, useState } from 'react';
import {
  INVENTORY_STOCK_DATA,
  getStockStatus,
} from '../../../../features/inventory/data/inventoryMockData';
import { LowStockKpiCards } from '../../../../features/inventory/components/LowStockKpiCards';
import {
  LowStockFilterBar,
  type LowStockPriorityFilter,
  type LowStockSortOption,
} from '../../../../features/inventory/components/LowStockFilterBar';
import { LowStockAlertsTable } from '../../../../features/inventory/components/LowStockAlertsTable';

export default function InventoryLowStockPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] =
    useState<LowStockPriorityFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [sortBy, setSortBy] = useState<LowStockSortOption>('critical_first');

  // استخراج القطع المنخفضة أو النافدة فقط
  const alertBaseItems = useMemo(
    () =>
      INVENTORY_STOCK_DATA.filter((item) => getStockStatus(item) !== 'available'),
    []
  );

  const categories = useMemo(
    () => Array.from(new Set(alertBaseItems.map((i) => i.category))),
    [alertBaseItems]
  );
  const brands = useMemo(
    () => Array.from(new Set(alertBaseItems.map((i) => i.brand))),
    [alertBaseItems]
  );

  const counts = useMemo(() => {
    return alertBaseItems.reduce(
      (acc, item) => {
        const status = getStockStatus(item);
        acc.all += 1;
        if (status === 'out') acc.out += 1;
        if (status === 'low') acc.low += 1;
        return acc;
      },
      { all: 0, out: 0, low: 0 }
    );
  }, [alertBaseItems]);

  const filteredAlerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = alertBaseItems.filter((item) => {
      const status = getStockStatus(item);
      if (priorityFilter !== 'all' && status !== priorityFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter)
        return false;
      if (brandFilter !== 'all' && item.brand !== brandFilter) return false;

      if (q) {
        const searchable =
          `${item.partName} ${item.oemNumber} ${item.sku} ${item.shelfLocation} ${item.brand} ${item.category}`.toLowerCase();
        if (!searchable.includes(q)) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      const statusA = getStockStatus(a);
      const statusB = getStockStatus(b);
      const availA = Math.max(0, a.onHand - a.reserved);
      const availB = Math.max(0, b.onHand - b.reserved);

      if (sortBy === 'critical_first') {
        if (statusA !== statusB) return statusA === 'out' ? -1 : 1;
        return availA - availB;
      }
      if (sortBy === 'qty_asc') return availA - availB;
      return b.suggestedReorder - a.suggestedReorder;
    });
  }, [
    alertBaseItems,
    searchQuery,
    priorityFilter,
    categoryFilter,
    brandFilter,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    priorityFilter !== 'all' ||
    categoryFilter !== 'all' ||
    brandFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setBrandFilter('all');
    setSortBy('critical_first');
  };

  return (
    <div
      dir="rtl"
      className="min-h-full flex-1 bg-[#F5F7F8] p-4 sm:p-6 lg:p-7 pb-24 lg:pb-8"
    >
      <div className="max-w-[1600px] w-full mx-auto space-y-5">
        {/* الصف 1: بطاقات مؤشرات النواقص */}
        <LowStockKpiCards />

        {/* الصف 2: شريط البحث والفلترة */}
        <LowStockFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          brandFilter={brandFilter}
          onBrandChange={setBrandFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          categories={categories}
          brands={brands}
          counts={counts}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />

        {/* الصف 3: جدول تنبيهات النواقص */}
        <LowStockAlertsTable
          items={filteredAlerts}
          totalCount={alertBaseItems.length}
          onResetFilters={handleResetFilters}
        />
      </div>
    </div>
  );
}