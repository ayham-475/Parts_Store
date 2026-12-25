'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  FileText,
  Loader2,
  RotateCcw,
  X,
} from 'lucide-react';
import type { SubmitActionType } from '../../types';

interface AddProductActionsBarProps {
  submittingAction: SubmitActionType;
  isDirty: boolean;
  completionPercentage: number;
  onPublish: () => void;
  onSaveDraft: () => void;
  onCancel: () => void;
  onResetForm: () => void;
}

export const AddProductActionsBar = ({
  submittingAction,
  isDirty,
  completionPercentage,
  onPublish,
  onSaveDraft,
  onCancel,
  onResetForm,
}: AddProductActionsBarProps) => {
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const isBusy = submittingAction !== null;

  const handleCancelClick = () => {
    if (isDirty) {
      setConfirmCancelOpen(true);
      return;
    }
    onCancel();
  };

  return (
    <>
      <div
        role="region"
        aria-label="إجراءات حفظ وإلغاء المنتج"
        className="sticky bottom-16 lg:bottom-4 z-30 mt-6 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.08)] px-4 sm:px-6 py-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* يمين: حالة النموذج ونسبة الاكتمال */}
          <div className="flex items-center gap-3">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                isDirty
                  ? 'bg-amber-500 animate-pulse'
                  : completionPercentage === 100
                  ? 'bg-[#0F6D56]'
                  : 'bg-slate-300'
              }`}
            />
            <div className="text-right">
              <p className="text-[12.5px] font-black text-[#0F172A] leading-tight">
                {isDirty
                  ? 'توجد تعديلات غير محفوظة'
                  : 'تم حفظ آخر نسخة من البيانات'}
              </p>
              <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                اكتمال الحقول المطلوبة:{' '}
                <span className="font-black text-[#0F6D56]">
                  {completionPercentage}%
                </span>
              </p>
            </div>
          </div>

          {/* يسار: أزرار الإلغاء والمسودة والحفظ والنشر */}
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCancelClick}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 hover:border-rose-200 hover:bg-rose-50/70 text-slate-600 hover:text-rose-600 text-[12.5px] font-bold transition-all cursor-pointer disabled:opacity-50"
            >
              <X className="w-4 h-4" />
              <span>إلغاء</span>
            </button>

            <button
              type="button"
              onClick={onSaveDraft}
              disabled={isBusy}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#0F6D56]/40 hover:bg-[#F4F8F6] text-slate-700 hover:text-[#0F6D56] text-[12.5px] font-bold shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all cursor-pointer disabled:opacity-50"
            >
              {submittingAction === 'draft' ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#0F6D56]" />
              ) : (
                <FileText className="w-4 h-4 text-slate-500" />
              )}
              <span>
                {submittingAction === 'draft'
                  ? 'جاري حفظ المسودة...'
                  : 'حفظ كمسودة'}
              </span>
            </button>

            <button
              type="button"
              onClick={onPublish}
              disabled={isBusy}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F6D56] hover:bg-[#0B5341] active:scale-[0.99] text-white text-[12.5px] font-bold shadow-[0_4px_12px_rgba(15,109,86,0.24)] transition-all cursor-pointer disabled:opacity-60"
            >
              {submittingAction === 'publish' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" strokeWidth={2.6} />
              )}
              <span>
                {submittingAction === 'publish'
                  ? 'جاري الحفظ والنشر...'
                  : 'حفظ ونشر المنتج'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* نافذة تأكيد الإلغاء */}
      {confirmCancelOpen && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
          onClick={() => setConfirmCancelOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-[16px] font-black text-[#0F172A]">
                  تجاهل التغييرات غير المحفوظة؟
                </h3>
                <p className="text-[12.5px] font-medium text-slate-500 leading-relaxed">
                  لديك بيانات لم تُحفظ بعد في نموذج إضافة المنتج. يمكنك حفظها
                  كمسودة أو تفريغ الحقول أو الخروج لقائمة المنتجات.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setConfirmCancelOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[12px] font-bold transition-colors cursor-pointer"
              >
                متابعة التعديل
              </button>

              <button
                type="button"
                onClick={() => {
                  setConfirmCancelOpen(false);
                  onResetForm();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-amber-800 text-[12px] font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تفريغ الحقول</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setConfirmCancelOpen(false);
                  onCancel();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-bold transition-colors cursor-pointer"
              >
                تجاهل والخروج
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};