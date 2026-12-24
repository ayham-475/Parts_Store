'use client';

import React, { useMemo, useState } from 'react';
import {
  INSPECTION_DECISION_META,
  RESOLUTION_ACTION_LABELS,
  RETURNS_MOCK_DATA,
  RETURN_REASON_LABELS,
  RETURN_STATUS_META,
  exportRowsToCsv,
  type InspectionDecision,
  type ReturnReasonCategory,
  type ReturnRequestRecord,
} from '../../../../features/orders/ordersMockData';
import { ReturnsKpiCards } from '../../../../features/orders/components/ReturnsKpiCards';
import {
  ReturnsFilterBar,
  type ReturnTabKey,
} from '../../../../features/../features/orders/ordersMockData';
import { ReturnsTableAndCards } from '../../../../features/orders/components/ReturnsTableAndCards';

export default function ReturnsPage() {
  const [returnsList, setReturnsList] =
    useState<ReturnRequestRecord[]>(RETURNS_MOCK_DATA);
  const [activeTab, setActiveTab] = useState<ReturnTabKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [reasonFilter, setReasonFilter] = useState<'all' | ReturnReasonCategory>(
    'all'
  );
  const [inspectionFilter, setInspectionFilter] = useState<
    'all' | InspectionDecision
  >('all');

  const tabCounts = useMemo(() => {
    const counts: Record<ReturnTabKey, number> = {
      all: returnsList.length,
      pending_review: 0,
      received: 0,
      approved_good: 0,
      approved_damaged: 0,
      rejected: 0,
    };
    for (const r of returnsList) {
      if (r.requestStatus === 'pending_review') counts.pending_review += 1;
      if (r.requestStatus === 'received') counts.received += 1;
      if (
        (r.requestStatus === 'approved' ||
          r.requestStatus === 'refunded' ||
          r.requestStatus === 'closed') &&
        r.inspectionDecision === 'good_restock'
      ) {
        counts.approved_good += 1;
      }
      if (
        (r.requestStatus === 'approved' ||
          r.requestStatus === 'refunded' ||
          r.requestStatus === 'closed') &&
        r.inspectionDecision === 'damaged_writeoff'
      ) {
        counts.approved_damaged += 1;
      }
      if (r.requestStatus === 'rejected') counts.rejected += 1;
    }
    return counts;
  }, [returnsList]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return returnsList.filter((r) => {
      if (activeTab === 'pending_review' && r.requestStatus !== 'pending_review')
        return false;
      if (activeTab === 'received' && r.requestStatus !== 'received') return false;
      if (
        activeTab === 'approved_good' &&
        !(
          ['approved', 'refunded', 'closed'].includes(r.requestStatus) &&
          r.inspectionDecision === 'good_restock'
        )
      )
        return false;
      if (
        activeTab === 'approved_damaged' &&
        !(
          ['approved', 'refunded', 'closed'].includes(r.requestStatus) &&
          r.inspectionDecision === 'damaged_writeoff'
        )
      )
        return false;
      if (activeTab === 'rejected' && r.requestStatus !== 'rejected') return false;

      if (reasonFilter !== 'all' && r.reasonCategory !== reasonFilter)
        return false;
      if (
        inspectionFilter !== 'all' &&
        r.inspectionDecision !== inspectionFilter
      )
        return false;

      if (q) {
        const hay = `${r.returnNumber} ${r.orderNumber} ${r.customerName} ${r.partName} ${r.oemNumber} ${r.vehicleLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [returnsList, activeTab, searchQuery, reasonFilter, inspectionFilter]);

  const hasActiveFilters =
    activeTab !== 'all' ||
    searchQuery.trim() !== '' ||
    reasonFilter !== 'all' ||
    inspectionFilter !== 'all';

  const resetFilters = () => {
    setActiveTab('all');
    setSearchQuery('');
    setReasonFilter('all');
    setInspectionFilter('all');
  };

  const handleUpdateReturn = (updated: ReturnRequestRecord) => {
    setReturnsList((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      'returns-report.csv',
      [
        'رقم الإرجاع',
        'رقم الطلب',
        'العميل',
        'القطعة',
        'سبب الإرجاع',
        'قرار الفحص الفني',
        'الإجراء',
        'مبلغ الاسترداد (ر.ي)',
        'الحالة',
      ],
      filteredItems.map((r) => [
        r.returnNumber,
        r.orderNumber,
        r.customerName,
        r.partName,
        RETURN_REASON_LABELS[r.reasonCategory],
        INSPECTION_DECISION_META[r.inspectionDecision].label,
        RESOLUTION_ACTION_LABELS[r.resolutionAction],
        r.refundAmountYer,
        RETURN_STATUS_META[r.requestStatus].label,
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
            المرتجعات والضمان
          </h1>
          <p className="text-[12.5px] text-slate-500 font-medium mt-0.5">
            مراجعة طلبات الإرجاع، تسجيل قرار الفحص الفني، وإدارة الاسترداد أو إعادة القطعة للمخزون
          </p>
        </div>

        <ReturnsKpiCards returnsList={returnsList} />

        <ReturnsFilterBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          tabCounts={tabCounts}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          reasonFilter={reasonFilter}
          onReasonFilterChange={setReasonFilter}
          inspectionFilter={inspectionFilter}
          onInspectionFilterChange={setInspectionFilter}
          onExportCsv={handleExportCsv}
          onResetFilters={resetFilters}
          hasActiveFilters={hasActiveFilters}
        />

        <ReturnsTableAndCards
          items={filteredItems}
          totalCount={returnsList.length}
          onResetFilters={resetFilters}
          onUpdateReturn={handleUpdateReturn}
        />
      </main>
    </div>
  );
}