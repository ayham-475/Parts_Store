'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Eye,
  Printer,
  RotateCcw,
  Car,
  X,
  ClipboardCheck,
} from 'lucide-react';
import {
  INSPECTION_DECISION_META,
  RESOLUTION_ACTION_LABELS,
  RETURN_REASON_LABELS,
  RETURN_STATUS_META,
  formatYER,
  type InspectionDecision,
  type ReturnRequestRecord,
  type ReturnRequestStatus,
  type ReturnResolutionAction,
} from '../ordersMockData';

interface ReturnsTableAndCardsProps {
  items: ReturnRequestRecord[];
  totalCount: number;
  onResetFilters: () => void;
  onUpdateReturn: (updated: ReturnRequestRecord) => void;
}

export const ReturnsTableAndCards = ({
  items,
  totalCount,
  onResetFilters,
  onUpdateReturn,
}: ReturnsTableAndCardsProps) => {
  const [selected, setSelected] = useState<ReturnRequestRecord | null>(null);
  const [draftDecision, setDraftDecision] =
    useState<InspectionDecision>('pending');
  const [draftAction, setDraftAction] =
    useState<ReturnResolutionAction>('pending');
  const [draftStatus, setDraftStatus] =
    useState<ReturnRequestStatus>('pending_review');
  const [draftRefund, setDraftRefund] = useState(0);
  const [draftNotes, setDraftNotes] = useState('');

  const openReviewModal = (record: ReturnRequestRecord) => {
    setSelected(record);
    setDraftDecision(record.inspectionDecision);
    setDraftAction(record.resolutionAction);
    setDraftStatus(record.requestStatus);
    setDraftRefund(
      record.refundAmountYer || record.itemUnitPriceYer * record.quantityRequested
    );
    setDraftNotes(record.resolutionNotes);
  };

  const handleSaveReview = () => {
    if (!selected) return;
    onUpdateReturn({
      ...selected,
      inspectionDecision: draftDecision,
      resolutionAction: draftAction,
      requestStatus: draftStatus,
      refundAmountYer: draftStatus === 'rejected' ? 0 : Math.max(0, draftRefund),
      resolutionNotes: draftNotes,
      resolvedByName: 'سياف محمد',
      resolvedAt: 'الآن',
    });
    setSelected(null);
  };

  return (
    <section
      aria-label="جدول طلبات الإرجاع والضمان"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15.5px] sm:text-[16px] font-black text-[#0F172A]">
            طلبات الإرجاع والضمان (return_requests)
          </h2>
          <p className="text-[11.5px] text-slate-400 font-medium mt-0.5">
            توثيق الفحص الفني وربط القرار مباشرة بالمخزون والمالية
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#F4F8F6] border border-[#DCEAE3] text-[11.5px] font-bold text-[#0F6D56]">
          المعروض: {items.length} من أصل {totalCount}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="py-14 px-6 text-center space-y-3">
          <p className="text-[14px] font-bold text-slate-600">
            لا توجد طلبات إرجاع مطابقة للفلترة الحالية
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8F5EF] text-[#0B5341] text-[12px] font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إظهار كل الطلبات</span>
          </button>
        </div>
      ) : (
        <>
          {/* جدول الحاسوب والتابلت (>= md) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[1000px] text-right border-collapse">
              <thead>
                <tr className="bg-[#F8FAFB] text-slate-500 text-[11.5px] font-bold border-b border-slate-200/70">
                  <th className="py-3.5 px-5">رقم الإرجاع / الطلب</th>
                  <th className="py-3.5 px-3">العميل والقطعة والسيارة</th>
                  <th className="py-3.5 px-3">سبب الإرجاع</th>
                  <th className="py-3.5 px-3">قرار الفحص الفني</th>
                  <th className="py-3.5 px-3">الإجراء المالي والمخزني</th>
                  <th className="py-3.5 px-3">الحالة</th>
                  <th className="py-3.5 px-5 text-center">الإجراء</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-[12.5px]">
                {items.map((ret) => {
                  const statusMeta = RETURN_STATUS_META[ret.requestStatus];
                  const decisionMeta =
                    INSPECTION_DECISION_META[ret.inspectionDecision];

                  return (
                    <tr
                      key={ret.id}
                      className="hover:bg-[#F5FAF7]/85 transition-colors"
                    >
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <p className="font-black text-[#0F172A]">
                          {ret.returnNumber}
                        </p>
                        <Link
                          href={`/dashboard/orders/${ret.orderId}`}
                          className="text-[11px] font-bold text-[#0F6D56] hover:underline"
                        >
                          الطلب {ret.orderNumber}
                        </Link>
                      </td>

                      <td className="py-3.5 px-3">
                        <p className="font-bold text-[#0F172A]">
                          {ret.partName}
                        </p>
                        <p className="text-[11px] text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                          <span>{ret.customerName}</span>
                          <span>•</span>
                          <Car className="w-3 h-3 text-slate-400" />
                          <span>{ret.vehicleLabel}</span>
                        </p>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold">
                          {RETURN_REASON_LABELS[ret.reasonCategory]}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${decisionMeta.badgeClass}`}
                        >
                          {decisionMeta.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <p className="text-[12px] font-semibold text-slate-700">
                          {RESOLUTION_ACTION_LABELS[ret.resolutionAction]}
                        </p>
                        {ret.refundAmountYer > 0 && (
                          <p className="text-[11px] font-black text-[#0F6D56] mt-0.5">
                            استرداد: {formatYER(ret.refundAmountYer)}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openReviewModal(ret)}
                            title="عرض وفحص طلب الإرجاع"
                            className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-[#E6F5EE] hover:border-[#A7D8C5] hover:text-[#0F6D56] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            title="طباعة سند الإرجاع"
                            className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-600 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* بطاقات الجوال (< md) */}
          <div className="md:hidden divide-y divide-slate-100">
            {items.map((ret) => {
              const statusMeta = RETURN_STATUS_META[ret.requestStatus];
              const decisionMeta =
                INSPECTION_DECISION_META[ret.inspectionDecision];

              return (
                <div key={ret.id} className="p-4 space-y-3 bg-white">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[14px] font-black text-[#0F172A]">
                        {ret.returnNumber}
                      </p>
                      <Link
                        href={`/dashboard/orders/${ret.orderId}`}
                        className="text-[11px] font-bold text-[#0F6D56]"
                      >
                        الطلب {ret.orderNumber}
                      </Link>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="bg-[#F8FAFB] rounded-xl p-3 border border-slate-100 space-y-1">
                    <p className="text-[13px] font-bold text-[#0F172A]">
                      {ret.partName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {ret.customerName} • {ret.vehicleLabel}
                    </p>
                    <p className="text-[11.5px] font-semibold text-slate-700 pt-1">
                      السبب: {RETURN_REASON_LABELS[ret.reasonCategory]}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${decisionMeta.badgeClass}`}
                    >
                      {decisionMeta.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => openReviewModal(ret)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F6D56] text-white text-[11.5px] font-bold"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      <span>فحص وقرار</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* نافذة فحص القطعة واتخاذ القرار */}
      {selected && (
        <div
          className="fixed inset-0 z-[95] bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 p-5 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[16px] font-black text-[#0F172A]">
                  مراجعة طلب الإرجاع {selected.returnNumber}
                </h3>
                <p className="text-[11.5px] text-slate-400 font-semibold">
                  مرتبط بالطلب {selected.orderNumber} • {selected.customerName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[#F8FAFB] border border-slate-200/70 p-3.5 text-[12.5px] space-y-1">
              <p className="font-bold text-[#0F172A]">{selected.partName}</p>
              <p className="text-slate-500">
                السبب: {RETURN_REASON_LABELS[selected.reasonCategory]} • الكمية:{' '}
                {selected.quantityRequested}
              </p>
              <p className="text-slate-700 pt-1">
                <span className="font-bold">وصف العميل:</span>{' '}
                {selected.customerDescription}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-bold text-slate-600 mb-1">
                  قرار الفحص الفني
                </label>
                <select
                  value={draftDecision}
                  onChange={(e) =>
                    setDraftDecision(e.target.value as InspectionDecision)
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[12.5px] font-bold focus:outline-none focus:border-[#127A60]"
                >
                  {(Object.keys(INSPECTION_DECISION_META) as InspectionDecision[]).map(
                    (k) => (
                      <option key={k} value={k}>
                        {INSPECTION_DECISION_META[k].label}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-600 mb-1">
                  حالة طلب الإرجاع
                </label>
                <select
                  value={draftStatus}
                  onChange={(e) =>
                    setDraftStatus(e.target.value as ReturnRequestStatus)
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[12.5px] font-bold focus:outline-none focus:border-[#127A60]"
                >
                  {(Object.keys(RETURN_STATUS_META) as ReturnRequestStatus[]).map(
                    (k) => (
                      <option key={k} value={k}>
                        {RETURN_STATUS_META[k].label}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-slate-600 mb-1">
                الإجراء المالي والمخزني
              </label>
              <select
                value={draftAction}
                onChange={(e) =>
                  setDraftAction(e.target.value as ReturnResolutionAction)
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[12.5px] font-bold focus:outline-none focus:border-[#127A60]"
              >
                {(Object.keys(RESOLUTION_ACTION_LABELS) as ReturnResolutionAction[]).map(
                  (k) => (
                    <option key={k} value={k}>
                      {RESOLUTION_ACTION_LABELS[k]}
                    </option>
                  )
                )}
              </select>
            </div>

            {draftStatus !== 'rejected' && (
              <div>
                <label className="block text-[12px] font-bold text-slate-600 mb-1">
                  مبلغ الاسترداد المعتمد (ر.ي)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draftRefund}
                  onChange={(e) => setDraftRefund(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[13px] font-bold text-left focus:outline-none focus:border-[#127A60]"
                  dir="ltr"
                />
              </div>
            )}

            <div>
              <label className="block text-[12px] font-bold text-slate-600 mb-1">
                ملاحظات الفحص والقرار
              </label>
              <textarea
                rows={3}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                placeholder="اكتب نتيجة الفحص الفني وملاحظات المخزون والمالية..."
                className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[12.5px] focus:outline-none focus:border-[#127A60]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-[12.5px] font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSaveReview}
                className="px-4 py-2 rounded-xl bg-[#0F6D56] hover:bg-[#0B5341] text-white text-[12.5px] font-bold cursor-pointer"
              >
                حفظ قرار الفحص
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};