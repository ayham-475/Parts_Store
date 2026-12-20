'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Trash2,
  Info,
  CheckCircle2,
  ShieldCheck,
  X,
  Loader2,
} from 'lucide-react';

export type DialogVariant = 'danger' | 'warning' | 'info' | 'success' | 'brand';

export interface DialogOptions {
  title: string;
  message: string;
  badge?: string;
  variant?: DialogVariant;
  confirmText?: string;
  cancelText?: string;
  hideCancel?: boolean;
  /** نص إضافي اختياري يطلب من المستخدم كتابته لتأكيد العمليات الحساسة جداً */
  requireConfirmWord?: string;
  /** محتوى JSX مخصص اختياري داخل الدايالوق */
  customContent?: React.ReactNode;
  /** دالة غير متزامنة تُنفَّذ قبل إغلاق الدايالوق مع إظهار مؤشر تحميل */
  onAsyncConfirm?: () => Promise<void> | void;
}

interface ModernDialogProps {
  isOpen: boolean;
  options: DialogOptions | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const VARIANT_STYLES: Record<
  DialogVariant,
  {
    icon: React.ElementType;
    headerBg: string;
    iconWrapper: string;
    iconColor: string;
    confirmBtn: string;
    badgeStyle: string;
  }
> = {
  danger: {
    icon: Trash2,
    headerBg: 'from-rose-950 via-[#1E0B14] to-[#0A1128]',
    iconWrapper: 'bg-rose-500/20 border-rose-400/30',
    iconColor: 'text-rose-400',
    confirmBtn:
      'bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/25',
    badgeStyle: 'bg-rose-500/20 text-rose-200 border-rose-400/30',
  },
  warning: {
    icon: AlertTriangle,
    headerBg: 'from-amber-950 via-[#1F1608] to-[#0A1128]',
    iconWrapper: 'bg-amber-500/20 border-amber-400/30',
    iconColor: 'text-amber-400',
    confirmBtn:
      'bg-amber-500 hover:bg-amber-600 text-[#0A1128] shadow-lg shadow-amber-500/25',
    badgeStyle: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
  },
  info: {
    icon: Info,
    headerBg: 'from-[#0038A8] via-[#0F2147] to-[#0A1128]',
    iconWrapper: 'bg-blue-500/20 border-blue-400/30',
    iconColor: 'text-sky-300',
    confirmBtn:
      'bg-[#0057FF] hover:bg-blue-700 text-white shadow-lg shadow-blue-600/25',
    badgeStyle: 'bg-blue-500/20 text-blue-200 border-blue-400/30',
  },
  success: {
    icon: CheckCircle2,
    headerBg: 'from-emerald-950 via-[#08221B] to-[#0A1128]',
    iconWrapper: 'bg-emerald-500/20 border-emerald-400/30',
    iconColor: 'text-emerald-400',
    confirmBtn:
      'bg-[#059669] hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25',
    badgeStyle: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
  },
  brand: {
    icon: ShieldCheck,
    headerBg: 'from-[#0A1128] via-[#0F2147] to-[#162D5C]',
    iconWrapper: 'bg-[#FDE047]/15 border-[#FDE047]/30',
    iconColor: 'text-[#FDE047]',
    confirmBtn:
      'bg-[#FDE047] hover:bg-yellow-300 text-[#0A1128] shadow-lg shadow-yellow-500/20',
    badgeStyle: 'bg-white/10 text-[#FDE047] border-white/15',
  },
};

export default function ModernDialog({
  isOpen,
  options,
  onConfirm,
  onCancel,
}: ModernDialogProps) {
  const [typedWord, setTypedWord] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // تصفير حقل التحقق عند فتح دايالوق جديد
  useEffect(() => {
    if (isOpen) {
      setTypedWord('');
      setIsProcessing(false);
    }
  }, [isOpen, options]);

  // إغلاق بزر Escape ومنع تمرير الخلفية أثناء الفتح
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isProcessing, onCancel]);

  if (!isOpen || !options) return null;

  const variant = options.variant ?? 'info';
  const style = VARIANT_STYLES[variant];
  const Icon = style.icon;

  const isWordMatched =
    !options.requireConfirmWord ||
    typedWord.trim() === options.requireConfirmWord.trim();

  const handleConfirmClick = async () => {
    if (!isWordMatched || isProcessing) return;

    if (options.onAsyncConfirm) {
      try {
        setIsProcessing(true);
        await options.onAsyncConfirm();
        onConfirm();
      } catch {
        setIsProcessing(false);
      }
    } else {
      onConfirm();
    }
  };

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="global-dialog-title"
      className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      {/* الخلفية المعتمة الضبابية */}
      <div
        onClick={() => !isProcessing && onCancel()}
        className="fixed inset-0 bg-[#0A1128]/70 backdrop-blur-xs animate-in fade-in duration-200"
      />

      {/* جسم النافذة الحوارية */}
      <div className="relative z-10 w-full sm:max-w-[460px] bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200">
        {/* الترويسة المتدرجة */}
        <div
          className={`bg-gradient-to-l ${style.headerBg} px-5 py-4 sm:px-6 sm:py-5 text-white relative`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${style.iconWrapper}`}
              >
                <Icon className={`w-5 h-5 ${style.iconColor}`} />
              </div>

              <div>
                {options.badge && (
                  <span
                    className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-black mb-1 ${style.badgeStyle}`}
                  >
                    {options.badge}
                  </span>
                )}
                <h3
                  id="global-dialog-title"
                  className="text-[15.5px] sm:text-[16.5px] font-black leading-snug text-white"
                >
                  {options.title}
                </h3>
              </div>
            </div>

            <button
              type="button"
              disabled={isProcessing}
              onClick={onCancel}
              aria-label="إغلاق النافذة"
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white/75 hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* المحتوى النصي والتفاصيل */}
        <div className="p-5 sm:p-6 space-y-4">
          <p className="text-[13px] sm:text-[13.5px] font-bold text-slate-600 leading-relaxed">
            {options.message}
          </p>

          {options.customContent && (
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5">
              {options.customContent}
            </div>
          )}

          {/* حقل تأكيد الكلمة للعمليات الحساسة جداً (اختياري) */}
          {options.requireConfirmWord && (
            <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-3.5 space-y-2">
              <label className="block text-[11.5px] font-extrabold text-rose-900">
                لتأكيد هذا الإجراء، اكتب كلمة{' '}
                <span className="px-1.5 py-0.5 rounded bg-rose-100 font-black text-rose-700 select-all">
                  {options.requireConfirmWord}
                </span>{' '}
                في الحقل أدناه:
              </label>
              <input
                type="text"
                value={typedWord}
                onChange={(e) => setTypedWord(e.target.value)}
                placeholder={options.requireConfirmWord}
                className="w-full h-10 px-3 rounded-xl border border-rose-300 bg-white focus:border-rose-500 outline-none text-[13px] font-black text-slate-800"
              />
            </div>
          )}

          {/* أزرار الإجراءات */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
            {!options.hideCancel && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={onCancel}
                className="h-11 px-5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[13px] font-black transition-colors cursor-pointer disabled:opacity-50"
              >
                {options.cancelText || 'إلغاء الأمر'}
              </button>
            )}

            <button
              type="button"
              disabled={!isWordMatched || isProcessing}
              onClick={handleConfirmClick}
              className={`h-11 px-6 rounded-xl text-[13px] font-black flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${style.confirmBtn}`}
            >
              {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{options.confirmText || 'تأكيد والمتابعة'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}