'use client';

import React, { useMemo, useState } from 'react';
import {
  INVENTORY_STOCK_DATA,
  getStockStatus,
} from '../../../features/inventory/data/inventoryMockData';
import { StockKpiCards } from '../../../features/inventory/components/StockKpiCards';
import {
  StockFilterBar,
  type StockSortOption,
  type StockStatusFilter,
} from '../../../features/inventory/components/StockFilterBar';
import { StockBalancesTable } from '../../../features/inventory/components/StockBalancesTable';

export default function InventoryStockPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StockStatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [shelfFilter, setShelfFilter] = useState('all');
  const [sortBy, setSortBy] = useState<StockSortOption>('qty_desc');

  // قوائم الخيارات الفريدة للفلترة
  const categories = useMemo(
    () => Array.from(new Set(INVENTORY_STOCK_DATA.map((i) => i.category))),
    []
  );
  const brands = useMemo(
    () => Array.from(new Set(INVENTORY_STOCK_DATA.map((i) => i.brand))),
    []
  );
  const shelves = useMemo(
    () => Array.from(new Set(INVENTORY_STOCK_DATA.map((i) => i.shelfLocation))),
    []
  );

  // إحصاءات التبويبات الحية
  const statusCounts = useMemo(() => {
    return INVENTORY_STOCK_DATA.reduce(
      (acc, item) => {
        const status = getStockStatus(item);
        acc.all += 1;
        acc[status] += 1;
        return acc;
      },
      { all: 0, available: 0, low: 0, out: 0 }
    );
  }, []);

  // تطبيق البحث والفلترة والفرز على الجدول
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = INVENTORY_STOCK_DATA.filter((item) => {
      const status = getStockStatus(item);
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter)
        return false;
      if (brandFilter !== 'all' && item.brand !== brandFilter) return false;
      if (shelfFilter !== 'all' && item.shelfLocation !== shelfFilter)
        return false;

      if (q) {
        const searchable =
          `${item.partName} ${item.oemNumber} ${item.sku} ${item.shelfLocation} ${item.brand} ${item.category}`.toLowerCase();
        if (!searchable.includes(q)) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      const availA = Math.max(0, a.onHand - a.reserved);
      const availB = Math.max(0, b.onHand - b.reserved);

      if (sortBy === 'qty_desc') return availB - availA;
      if (sortBy === 'qty_asc') return availA - availB;
      if (sortBy === 'reserved_desc') return b.reserved - a.reserved;
      return a.partName.localeCompare(b.partName, 'ar');
    });
  }, [
    searchQuery,
    statusFilter,
    categoryFilter,
    brandFilter,
    shelfFilter,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'all' ||
    categoryFilter !== 'all' ||
    brandFilter !== 'all' ||
    shelfFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setBrandFilter('all');
    setShelfFilter('all');
    setSortBy('qty_desc');
  };

  return (
    <div
      dir="rtl"
      className="min-h-full flex-1 bg-[#F5F7F8] p-4 sm:p-6 lg:p-7 pb-24 lg:pb-8"
    >
      <div className="max-w-[1600px] w-full mx-auto space-y-5">
        {/* الصف 1: بطاقات المؤشرات */}
        <StockKpiCards />

        {/* الصف 2: شريط البحث والفلترة */}
        <StockFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          brandFilter={brandFilter}
          onBrandChange={setBrandFilter}
          shelfFilter={shelfFilter}
          onShelfChange={setShelfFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          categories={categories}
          brands={brands}
          shelves={shelves}
          counts={statusCounts}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />

        {/* الصف 3: جدول الأرصدة */}
        <StockBalancesTable
          items={filteredItems}
          totalItemsCount={INVENTORY_STOCK_DATA.length}
          onResetFilters={handleResetFilters}
        />
      </div>
    </div>
  );
}