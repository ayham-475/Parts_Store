'use client';

import React, { useMemo, useState } from 'react';
import {
  INVENTORY_MOVEMENTS_DATA,
  type MovementTimeRange,
} from '../../../../features/inventory/data/inventoryMockData';
import { MovementsKpiCards } from '../../../../features/inventory/components/MovementsKpiCards';
import {
  MovementsFilterBar,
  type MovementTypeFilter,
} from '../../../../features/inventory/components/MovementsFilterBar';
import { MovementsLogTable } from '../../../../features/inventory/components/MovementsLogTable';

export default function InventoryMovementsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<MovementTypeFilter>('all');
  const [timeRange, setTimeRange] = useState<MovementTimeRange>('all');

  const filteredMovements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return INVENTORY_MOVEMENTS_DATA.filter((mov) => {
      if (typeFilter !== 'all' && mov.movementType !== typeFilter) return false;

      if (timeRange === 'today' && mov.timeRangeBucket !== 'today')
        return false;
      if (
        timeRange === '7d' &&
        mov.timeRangeBucket !== 'today' &&
        mov.timeRangeBucket !== '7d'
      )
        return false;

      if (q) {
        const searchable =
          `${mov.id} ${mov.partName} ${mov.oemNumber} ${mov.reference} ${mov.performedBy} ${mov.notes}`.toLowerCase();
        if (!searchable.includes(q)) return false;
      }

      return true;
    });
  }, [searchQuery, typeFilter, timeRange]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || typeFilter !== 'all' || timeRange !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setTimeRange('all');
  };

  return (
    <div
      dir="rtl"
      className="min-h-full flex-1 bg-[#F5F7F8] p-4 sm:p-6 lg:p-7 pb-24 lg:pb-8"
    >
      <div className="max-w-[1600px] w-full mx-auto space-y-5">
        {/* الصف 1: بطاقات ملخص الحركات */}
        <MovementsKpiCards />

        {/* الصف 2: شريط البحث والفلترة */}
        <MovementsFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          typeFilter={typeFilter}
          onTypeChange={setTypeFilter}
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
          totalCount={INVENTORY_MOVEMENTS_DATA.length}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />

        {/* الصف 3: جدول الحركات التفصيلي */}
        <MovementsLogTable
          items={filteredMovements}
          totalCount={INVENTORY_MOVEMENTS_DATA.length}
          onResetFilters={handleResetFilters}
        />
      </div>
    </div>
  );
}