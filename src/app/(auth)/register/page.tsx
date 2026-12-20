  'use client';

import React, { useState } from 'react';
import { RegistrationStepper } from '../../../features/auth/components/RegistrationStepper';
import { StepOneDetails } from '../../../features/auth/components/StepOneDetails';

// مكونات التاجر (Store)
import { StepTwoStoreInfo } from '../../../features/auth/components/StepTwoStoreInfo';
import { StepThreeDelivery } from '../../../features/auth/components/StepThreeDelivery';
import { StepFourDocuments } from '../../../features/auth/components/StepFourDocuments';
import { SuccessScreen } from '../../../features/auth/components/SuccessScreen';
import { RegisterProvider } from '../../../features/auth/hooks/useRegisterStore';

// مكونات الورشة (Workshop)
import { StepTwoWorkshopInfo } from '../../../features/auth/components/workshops/StepTwoWorkshopLocation';
import { StepThreeWorkshopLocation } from '../../../features/auth/components/workshops/StepThreeWorkshopDocs';
import { StepFourWorkshopDocs } from '../../../features/auth/components/workshops/StepFourWorkshopDocs';
import { WorkshopSuccessScreen } from '../../../features/auth/components/workshops/WorkshopSuccessScreen';
import { WorkshopRegisterProvider } from '../../../features/auth/hooks/useRegisterWorkshop';

export type AccountRole = 'customer' | 'store' | 'workshop';

// ==========================================
// 1. مكون إدارة الخطوات الموحد لجميع الأدوار
// ==========================================
function UnifiedRegistrationWizard() {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedRole, setSelectedRole] = useState<AccountRole>('customer');
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const handleRoleChange = (role: AccountRole) => {
    setSelectedRole(role);
    // إعادة ضبط الخطوة إلى 1 عند تغيير نوع الحساب في المرحلة الأولى
    if (currentStep !== 1) {
      setCurrentStep(1);
    }
  };

  const handleNext = (role?: AccountRole) => {
    if (role) setSelectedRole(role);
    if (currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStepClick = (targetStep: number) => {
    if (targetStep >= 2 && targetStep < currentStep) {
      setCurrentStep(targetStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCompleteRegistration = () => {
    setIsCompleted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // توسيع البطاقة تلقائياً في خطوات المنشآت لاستيعاب الخريطة والقوائم المنسدلة والوثائق بأريحية
  const containerWidthClass = isCompleted
    ? 'max-w-[520px]'
    : currentStep === 1
      ? 'max-w-[600px]'
      : 'max-w-[680px]';

  return (
    <div
      className={`w-full ${containerWidthClass} bg-white rounded-[24px] border border-slate-200 shadow-xl shadow-slate-200/60 p-6 sm:p-10 relative transition-all duration-500`}
    >
      {!isCompleted ? (
        <>
          {/* شريط التنقل الديناميكي: يختفي للمشتري الفرد ويتكيّف تلقائياً للتاجر أو الورشة */}
          {selectedRole !== 'customer' && (
            <RegistrationStepper
              currentStep={currentStep}
              accountType={selectedRole}
              onStepClick={handleStepClick}
            />
          )}

          {/* عرض المكونات حسب الخطوة ونوع الحساب المختار */}
          <div className={selectedRole !== 'customer' ? 'mt-6' : ''}>
            {/* الخطوة 1: مشتركة لجميع الأدوار */}
            {currentStep === 1 && (
              <StepOneDetails
                onNext={handleNext}
                onPrev={handlePrev}
                onRoleChange={handleRoleChange}
                onComplete={handleCompleteRegistration}
              />
            )}

            {/* مسار التاجر (Store Steps 2 - 4) */}
            {selectedRole === 'store' && currentStep === 2 && (
              <StepTwoStoreInfo
                onNext={() => handleNext()}
                onPrev={handlePrev}
              />
            )}
            {selectedRole === 'store' && currentStep === 3 && (
              <StepThreeDelivery
                onNext={() => handleNext()}
                onPrev={handlePrev}
              />
            )}
            {selectedRole === 'store' && currentStep === 4 && (
              <StepFourDocuments
                onComplete={handleCompleteRegistration}
                onPrev={handlePrev}
              />
            )}

            {/* مسار الورشة (Workshop Steps 2 - 4) */}
            {selectedRole === 'workshop' && currentStep === 2 && (
              <StepTwoWorkshopInfo
                onNext={() => handleNext()}
                onPrev={handlePrev}
              />
            )}
            {selectedRole === 'workshop' && currentStep === 3 && (
              <StepThreeWorkshopLocation
                onNext={() => handleNext()}
                onPrev={handlePrev}
              />
            )}
            {selectedRole === 'workshop' && currentStep === 4 && (
              <StepFourWorkshopDocs
                onComplete={handleCompleteRegistration}
                onPrev={handlePrev}
              />
            )}
          </div>
        </>
      ) : selectedRole === 'workshop' ? (
        /* شاشة نجاح تسجيل الورشة وحالة المراجعة الإدارية */
        <WorkshopSuccessScreen />
      ) : (
        /* شاشة نجاح تسجيل العميل أو التاجر */
        <SuccessScreen />
      )}
    </div>
  );
}

// ==========================================
// 2. الصفحة الرئيسية المصدّرة (تجمع مزودات الحالة)
// ==========================================
export default function UnifiedRegistrationPage() {
  return (
    <div
      className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-4 py-10"
      dir="rtl"
    >
      <RegisterProvider>
        <WorkshopRegisterProvider>
          <UnifiedRegistrationWizard />
        </WorkshopRegisterProvider>
      </RegisterProvider>
    </div>
  );
}