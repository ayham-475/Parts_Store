'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { FormFeedback } from '../types';

interface FormFeedbackBannerProps {
  feedback: FormFeedback | null;
  onDismiss: () => void;
}

export const FormFeedbackBanner = ({
  feedback,
  onDismiss,
}: FormFeedbackBannerProps) => {
  if (!feedback) return null;

  const styles =
    feedback.type === 'success'
      ? 'bg-[#EBF7F2] border-[#BDE2D4] text-[#0D6B54]'
      : feedback.type === 'error'
      ? 'bg-rose-50 border-rose-200 text-rose-700'
      : 'bg-amber-50 border-amber-200 text-amber-800';

  const Icon =
    feedback.type === 'success'
      ? CheckCircle2
      : feedback.type === 'error'
      ? AlertCircle
      : Info;

  return (
    <div
      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-[13px] font-bold ${styles}`}
    >
      <div className="flex items-center gap-2.5">
        <Icon className="w-4.5 h-4.5 shrink-0" />
        <span>{feedback.message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="إغلاق الإشعار"
        className="opacity-70 hover:opacity-100 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};