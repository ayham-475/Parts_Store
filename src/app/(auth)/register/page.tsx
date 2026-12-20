'use client';

import React, { useState } from 'react';
import { StepOneDetails } from '../../../features/auth/components/StepOneDetails';
import { SuccessScreen } from '../../../features/auth/components/SuccessScreen';

export type AccountRole = 'customer';

export default function UnifiedRegistrationPage() {
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const handleCompleteRegistration = () => {
    setIsCompleted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const containerWidthClass = isCompleted ? 'max-w-[520px]' : 'max-w-[600px]';

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#F4F4F5] via-white to-[#FEE2E2]/40 flex items-center justify-center p-4 py-10"
      dir="rtl"
    >
      <div
        className={`w-full ${containerWidthClass} bg-white rounded-[28px] border border-zinc-200 shadow-[0_20px_50px_-20px_rgba(24,24,27,0.18)] p-6 sm:p-10 relative transition-all duration-500`}
      >
        {!isCompleted ? (
          <StepOneDetails
            onNext={() => handleCompleteRegistration()}
            onPrev={() => {}}
            onComplete={handleCompleteRegistration}
          />
        ) : (
          <SuccessScreen accountType="customer" />
        )}
      </div>
    </div>
  );
}