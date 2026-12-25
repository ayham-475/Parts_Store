'use client';

import React from 'react';
import { useAddProductForm } from '../../../../features/inventory/AddProduct/hooks/useAddProductForm';
import { FormFeedbackBanner } from '../../../../features/inventory/AddProduct/components/FormFeedbackBanner';
import { MasterPartCompatibilityCard } from '../../../../features/inventory/AddProduct/components/MasterPartCompatibilityCard';
import { ProductCommercialInfoCard } from '../../../../features/inventory/AddProduct/components/MasterPartSection/ProductCommercialInfoCard';
import { PricingAndInventoryCard } from '../../../../features/inventory/AddProduct/components/MasterPartSection/PricingAndInventoryCard';
import { ProductImagesCard } from '../../../../features/inventory/AddProduct/components/MasterPartSection/ProductImagesCard';
import { PublishStatusCard } from '../../../../features/inventory/AddProduct/components/MasterPartSection/PublishStatusCard';
import { CompletionSummaryCard } from '../../../../features/inventory/AddProduct/components/MasterPartSection/CompletionSummaryCard';
import { AddProductActionsBar } from '../../../../features/inventory/AddProduct/components/MasterPartSection/AddProductActionsBar';

export default function AddProductPage() {
  const {
    form,
    referenceData,
    errors,
    isDirty,
    feedback,
    submittingAction,
    completionItems,
    completionPercentage,
    actions,
  } = useAddProductForm();

  return (
    <div
      dir="rtl"
      className="min-h-full flex-1 bg-[#F5F7F8] flex flex-col pb-24 lg:pb-10"
    >

      <main className="p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5">
        <FormFeedbackBanner
          feedback={feedback}
          onDismiss={actions.dismissFeedback}
        />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* العمود الأيمن: البطاقات الثلاث الرئيسية */}
          <div className="xl:col-span-8 space-y-5">
            <MasterPartCompatibilityCard
              form={form}
              referenceData={referenceData}
              error={errors.master_part}
              onModeChange={actions.setMasterPartMode}
              onSelectMasterPart={actions.selectMasterPart}
              onSelectPartNumber={actions.selectPartNumber}
              onUpdateNewMasterPart={actions.updateNewMasterPart}
              onAddCompatibility={actions.addCompatibility}
              onRemoveCompatibility={actions.removeCompatibility}
              onAddSpec={actions.addTechnicalSpec}
              onUpdateSpec={actions.updateTechnicalSpec}
              onRemoveSpec={actions.removeTechnicalSpec}
            />

            <ProductCommercialInfoCard
              form={form}
              partBrands={referenceData.partBrands}
              errors={errors}
              onChange={actions.updateField}
              onSelectBrand={actions.selectBrand}
              onAutoGenerateSku={actions.generateSku}
            />

            <PricingAndInventoryCard
              form={form}
              errors={errors}
              onChange={actions.updateField}
            />
          </div>

          {/* العمود الأيسر: الصور + حالة النشر + ملخص الاكتمال */}
          <aside className="xl:col-span-4 space-y-5 xl:sticky xl:top-24">
            <ProductImagesCard
              images={form.images}
              onAddFiles={actions.addImages}
              onSetPrimary={actions.setPrimaryImage}
              onRemoveImage={actions.removeImage}
              onUpdateAlt={actions.updateImageAlt}
            />

            <PublishStatusCard
              isActive={form.is_active}
              channels={form.channels}
              onToggleActive={(val) => actions.updateField('is_active', val)}
              onToggleChannel={actions.toggleChannel}
            />

            <CompletionSummaryCard
              items={completionItems}
              percentage={completionPercentage}
            />
          </aside>
        </div>

        <AddProductActionsBar
          submittingAction={submittingAction}
          isDirty={isDirty}
          completionPercentage={completionPercentage}
          onPublish={() => actions.submit('publish')}
          onSaveDraft={() => actions.submit('draft')}
          onCancel={actions.cancel}
          onResetForm={actions.resetForm}
        />
      </main>
    </div>
  );
}