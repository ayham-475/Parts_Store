import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface FitmentWidgetProps {
  isCompatible: boolean;
  vehicleName: string;
}

export default function LiveFitmentWidget({ isCompatible, vehicleName }: FitmentWidgetProps) {
  return (
    <div
      className={`mt-6 p-4 rounded-xl border flex items-start gap-3 transition-colors ${
        isCompatible
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
          : 'bg-amber-50 border-amber-200 text-amber-800'
      }`}
    >
      {isCompatible ? (
        <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
      ) : (
        <AlertCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
      )}
      
      <div className="flex flex-col">
        <span className="text-[14px] font-black">
          {isCompatible ? 'القطعة مطابقة تماماً لسيارتك' : 'تأكد من توافق القطعة'}
        </span>
        <span className="text-[12.5px] font-semibold opacity-90 mt-1">
          {isCompatible
            ? `بناءً على اختيارك: ${vehicleName}`
            : 'لم تقم بتحديد سيارتك بعد. يرجى تحديد المركبة لضمان الملاءمة.'}
        </span>
      </div>
    </div>
  );
}