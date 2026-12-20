'use client';

import React from 'react';
import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react';
import type { useSellerRfqConsole } from '../hooks/useSellerRfqConsole';

type ConsoleState = ReturnType<typeof useSellerRfqConsole>;

export const SellerIgnoreRfqModal = ({ c }: { c: ConsoleState }) => {
  const rfq = c.selectedRfq;
  if (!c.isIgnoreModalOpen || !rfq) return null;

  return (
    <div
      dir="rtl"
      onClick={() => !c.isDeletingRequest && c.setIsIgnoreModalOpen(false)}
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* الرأس التحذيري */}
        <div className="px-5 py-4 bg-rose-50 border-b border-rose-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-black text-rose-950">
                تأكيد إهمال وحذف الطلب نهائياً
              </h3>
              <p dir="ltr" className="text-xs font-mono font-bold text-rose-600 text-right">
                {rfq.request.request_code}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={c.isDeletingRequest}
            onClick={() => c.setIsIgnoreModalOpen(false)}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-xl bg-white/80 hover:bg-white text-slate-600 flex items-center justify-center cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* نص التأكيد */}
        <div className="p-5 space-y-4">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-1">
            <p className="font-black text-slate-900">
              {rfq.request.vehicle_summary_text || 'طلب قطعة مخصصة'}
            </p>
            <p className="font-bold text-slate-500">
              القطع: {rfq.items.map((i) => i.requested_part_name).join(' • ')}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 text-xs font-bold text-rose-900 leading-relaxed">
            هل أنت متأكد من عدم اهتمامك بهذا الطلب؟
            <span className="block mt-1 font-black text-rose-700">
              سيتم حذف هذا الطلب نهائياً من قاعدة البيانات ولن تتمكن من استرجاعه أو الحصول عليه مرة ثانية أبداً.
            </span>
          </div>
        </div>

        {/* أزرار القرار */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2.5">
          <button
            type="button"
            disabled={c.isDeletingRequest}
            onClick={() => c.setIsIgnoreModalOpen(false)}
            className="flex-1 h-10.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-black cursor-pointer disabled:opacity-50"
          >
            تراجع (إبقاء الطلب)
          </button>

          <button
            type="button"
            disabled={c.isDeletingRequest}
            onClick={c.handleConfirmIgnoreAndDelete}
            className="flex-1 h-10.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
          >
            {c.isDeletingRequest ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري الحذف النهائي...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>نعم، حذف نهائياً</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};