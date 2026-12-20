'use client';

import React from 'react';
import { Check } from 'lucide-react';

type AccountRole = 'customer' | 'store' | 'workshop';

interface StepperProps {
  currentStep: number;
  accountType?: AccountRole;
  onStepClick?: (stepId: number) => void;
}

const STORE_STEPS = [
  { id: 1, label: 'تفاصيل التسجيل' },
  { id: 2, label: 'معلومات المتجر' },
  { id: 3, label: 'التوصيل والعمل' },
  { id: 4, label: 'التحقق والوثائق' },
];

const WORKSHOP_STEPS = [
  { id: 1, label: 'تفاصيل التسجيل' },
  { id: 2, label: 'معلومات الورشة' },
  { id: 3, label: 'الموقع والعمل' },
  { id: 4, label: 'التحقق والوثائق' },
];
  
export const RegistrationStepper = ({
  currentStep,
  accountType = 'customer',
}: StepperProps) => {
  // لا يظهر شريط الخطوات نهائياً في الصفحة الأولى إلا إذا اختار المستخدم متجراً أو ورشة
  if (accountType !== 'store' && accountType !== 'workshop') {
    return null;
  }

  const steps = accountType === 'workshop' ? WORKSHOP_STEPS : STORE_STEPS;
  const safeStep = Math.min(Math.max(currentStep, 1), steps.length);
  const progressPercent = ((safeStep - 1) / (steps.length - 1)) * 80;

  return (
    <nav
      aria-label="خطوات التسجيل"
      className="relative flex justify-between items-start mb-10 max-w-md mx-auto animate-in fade-in slide-in-from-top-2 duration-300"
      dir="rtl"
    >
      {/* الخط الخلفي الرمادي */}
      <div className="absolute top-5 left-[10%] right-[10%] h-[2px] bg-slate-200 z-0" />

      {/* الخط الأزرق (التقدم) */}
      <div
        className="absolute top-5 right-[10%] h-[2px] bg-[#0057FF] z-0 transition-all duration-300"
        style={{ width: `${progressPercent}%` }}
      />

      {steps.map((step) => {
        const isCompleted = step.id < safeStep;
        const isActive = step.id === safeStep;

        return (
          <div
            key={step.id}
            aria-current={isActive ? 'step' : undefined}
            className="relative z-10 flex flex-col items-center gap-2 w-1/4 text-center"
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-[15px] font-black transition-all duration-300 ${
                isCompleted
                  ? 'bg-[#0057FF] text-white border-none'
                  : isActive
                    ? 'bg-[#0057FF] text-white ring-4 ring-blue-100 border-none'
                    : 'bg-white text-slate-400 border-[2px] border-slate-200'
              }`}
            >
              {isCompleted ? <Check className="w-5 h-5 stroke-[3]" /> : step.id}
            </div>
            <span
              className={`text-[11px] font-extrabold leading-tight ${
                isActive || isCompleted ? 'text-[#0057FF]' : 'text-slate-400'
              }`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </nav>
  );
};