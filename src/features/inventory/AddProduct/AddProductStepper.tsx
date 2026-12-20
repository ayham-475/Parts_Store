'use client';

import React from 'react';
import { Check, Layers, QrCode } from 'lucide-react';

interface AddProductStepperProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

const STEPS = [
  {
    id: 1,
    label: 'الكتالوج والمواصفات والتسعير',
    shortLabel: 'بيانات الصنف والتسعير',
    icon: Layers,
  },
  {
    id: 2,
    label: 'المعاينة النهائية وطباعة الباركود المخزني',
    shortLabel: 'المعاينة والباركود',
    icon: QrCode,
  },
];

export const AddProductStepper = ({
  currentStep,
  onStepClick,
}: AddProductStepperProps) => {
  return (
    <div
      className="bg-white border border-slate-200/90 rounded-2xl p-1.5 sm:p-2 shadow-2xs grid grid-cols-2 gap-1.5 sm:gap-2"
      dir="rtl"
    >
      {STEPS.map((step) => {
        const isActive = step.id === currentStep;
        const isCompleted = step.id < currentStep;
        const Icon = step.icon;

        return (
          <button
            key={step.id}
            type="button"
            onClick={() => onStepClick?.(step.id)}
            className={`flex items-center justify-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl transition-all cursor-pointer ${
              isActive
                ? 'bg-gradient-to-l from-[#0057FF] to-[#0284C7] text-white shadow-md shadow-blue-500/20'
                : isCompleted
                ? 'bg-emerald-50 text-[#059669] border border-emerald-200'
                : 'bg-slate-50/70 text-slate-500 hover:bg-slate-100'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11.5px] font-black shrink-0 ${
                isActive
                  ? 'bg-white text-[#0057FF]'
                  : isCompleted
                  ? 'bg-[#059669] text-white'
                  : 'bg-slate-200/80 text-slate-600'
              }`}
            >
              {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step.id}
            </div>

            <Icon className="w-4 h-4 hidden md:block shrink-0 opacity-90" />

            <span className="text-[11.5px] sm:text-[13px] font-black truncate">
              <span className="sm:hidden">{step.shortLabel}</span>
              <span className="hidden sm:inline">{step.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
};