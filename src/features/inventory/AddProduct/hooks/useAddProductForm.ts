'use client';
///jflkdsafj;lakjf
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  EMPTY_ADD_PRODUCT_FORM,
  FALLBACK_REFERENCE_DATA,
} from '../constants';
import { addProductService } from '../service/addProductService';
import { buildAddProductFormData } from '../utils/buildProductPayload';
import { computeProductCompletion } from '../utils/computeCompletion';
import { generateProductSku, scrollToFirstError } from '../utils/partUtils';
import { validateProductForm } from '../utils/validateProductForm';
import { useProductImages } from './useProductImages';
import type {
  AddProductFormState,
  AddProductReferenceData,
  CompatibilityDraftRow,
  FormFeedback,
  FormValidationErrors,
  MasterPartMode,
  NewMasterPartDraft,
  SubmitActionType,
} from '../types';

export function useAddProductForm(){
  const router = useRouter();
  const [referenceData, setReferenceData] = useState<AddProductReferenceData>(
    
    FALLBACK_REFERENCE_DATA
  );
  const [form, setForm] = useState<AddProductFormState>(EMPTY_ADD_PRODUCT_FORM);
  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [isDirty, setIsDirty] = useState(false);
  const [submittingAction, setSubmittingAction] =//Stores 'publish', 'draft', or null.
    useState<SubmitActionType>(null);
  const [feedback, setFeedback] = useState<FormFeedback | null>(null);   //Stores alert/toast banner messages

  useEffect(() => {
    let active = true;
    addProductService
      .fetchReferenceData()
      .then((data) => {
        if (active) setReferenceData(data);
      })
      .catch(() => {
        // الإبقاء على البيانات الافتراضية دون كسر الشاشة
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = useCallback(
    <K extends keyof AddProductFormState>(
      field: K,
      value: AddProductFormState[K]
    ) => {
      setIsDirty(true);
      setForm((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) =>
        field in prev ? { ...prev, [field]: undefined } : prev
      );
    },
    []
  );

  const setMasterPartMode = useCallback((mode: MasterPartMode) => {
    setIsDirty(true);
    setForm((prev) => ({ ...prev, master_part_mode: mode }));
    setErrors((prev) => ({ ...prev, master_part: undefined }));
  }, []);

  const selectMasterPart = useCallback(
    (masterPartId: number | '') => {
      setIsDirty(true);
      const found = referenceData.masterParts.find(
        (item) => item.id === masterPartId
      );

      setForm((prev) => ({
        ...prev,
        selected_master_part_id: masterPartId,
        selected_part_number_id: found?.part_numbers[0]?.id ?? '',
        product_name_ar: found ? found.name_ar : prev.product_name_ar,
        product_name_en: found ? found.name_en : prev.product_name_en,
        sku: found
          ? `SKU-${found.sku_prefix}`
          : prev.sku,
      }));
      setErrors((prev) => ({ ...prev, master_part: undefined }));
    },
    [referenceData.masterParts]
  );

  const selectPartNumber = useCallback((partNumberId: number | '') => {
    setIsDirty(true);
    setForm((prev) => ({ ...prev, selected_part_number_id: partNumberId }));
  }, []);

  const updateNewMasterPart = useCallback(
    <K extends keyof NewMasterPartDraft>(
      field: K,
      value: NewMasterPartDraft[K]
    ) => {
      setIsDirty(true);
      setForm((prev) => ({
        ...prev,
        new_master_part: { ...prev.new_master_part, [field]: value },
      }));
      setErrors((prev) => ({ ...prev, master_part: undefined }));
    },
    []
  );

  const addCompatibility = useCallback((row: CompatibilityDraftRow) => {
    setIsDirty(true);
    setForm((prev) => ({
      ...prev,
      new_master_part: {
        ...prev.new_master_part,
        compatibilities: [...prev.new_master_part.compatibilities, row],
      },
    }));
    setErrors((prev) => ({ ...prev, master_part: undefined }));
  }, []);

  const removeCompatibility = useCallback((rowId: string) => {
    setIsDirty(true);
    setForm((prev) => ({
      ...prev,
      new_master_part: {
        ...prev.new_master_part,
        compatibilities: prev.new_master_part.compatibilities.filter(
          (item) => item.id !== rowId
        ),
      },
    }));
  }, []);

  const addTechnicalSpec = useCallback(() => {
    setIsDirty(true);
    setForm((prev) => ({
      ...prev,
      new_master_part: {
        ...prev.new_master_part,
        technical_specs: [
          ...prev.new_master_part.technical_specs,
          { id: `spec-${Date.now()}`, key: '', value: '' },
        ],
      },
    }));
  }, []);

  const updateTechnicalSpec = useCallback(
    (id: string, field: 'key' | 'value', value: string) => {
      setIsDirty(true);
      setForm((prev) => ({
        ...prev,
        new_master_part: {
          ...prev.new_master_part,
          technical_specs: prev.new_master_part.technical_specs.map((row) =>
            row.id === id ? { ...row, [field]: value } : row
          ),
        },
      }));
    },
    []
  );

  const removeTechnicalSpec = useCallback((id: string) => {
    setIsDirty(true);
    setForm((prev) => ({
      ...prev,
      new_master_part: {
        ...prev.new_master_part,
        technical_specs: prev.new_master_part.technical_specs.filter(
          (row) => row.id !== id
        ),
      },
    }));
  }, []);

  const selectBrand = useCallback(
    (brandId: number | '') => {
      setIsDirty(true);
      const found = referenceData.partBrands.find((b) => b.id === brandId);
      setForm((prev) => ({
        ...prev,
        part_brand_id: brandId,
        origin_country:
          found?.country_of_origin && !prev.origin_country
            ? found.country_of_origin
            : prev.origin_country,
      }));
    },
    [referenceData.partBrands]
  );

  const generateSku = useCallback(() => {
    const selected = referenceData.masterParts.find(
      (p) => p.id === form.selected_master_part_id
    );
    updateField('sku', generateProductSku(selected?.sku_prefix));
  }, [form.selected_master_part_id, referenceData.masterParts, updateField]);

  const toggleChannel = useCallback((channel: 'online_store' | 'pos') => {
    setIsDirty(true);
    setForm((prev) => ({
      ...prev,
      channels: {
        ...prev.channels,
        [channel]: !prev.channels[channel],
      },
    }));
  }, []);

  const imageHandlers = useProductImages({
    images: form.images,
    defaultAltPrefix: form.product_name_ar,
    onChangeImages: (updater) => {
      setIsDirty(true);
      setForm((prev) => ({ ...prev, images: updater(prev.images) }));
    },
    onValidationMessage: (message) => {
      setFeedback({ type: 'info', message });
    },
  });

  const resetForm = useCallback(() => {
    imageHandlers.revokeAll(form.images);
    setForm(EMPTY_ADD_PRODUCT_FORM);
    setErrors({});
    setIsDirty(false);
    setFeedback(null);
  }, [form.images, imageHandlers]);

  const submit = useCallback(
    async (action: 'publish' | 'draft') => {
      setFeedback(null);
      const nextErrors = validateProductForm(form);
      setErrors(nextErrors);

      if (Object.keys(nextErrors).length > 0) {
        setFeedback({
          type: 'error',
          message:
            'يرجى استكمال الحقول الإلزامية الموضحة باللون الأحمر قبل الحفظ.',
        });
        scrollToFirstError(nextErrors);
        return;
      }

      setSubmittingAction(action);
      try {
        const publishNow = action === 'publish';
        const formData = buildAddProductFormData(form, publishNow);
        // console.log('Image Files:', formData.getAll('images'));
        await addProductService.createProduct(formData);
    
        setIsDirty(false);
        setFeedback({
          type: 'success',
          message: publishNow
            ? 'تم حفظ ونشر المنتج وتهيئة المخزون الافتتاحي بنجاح.'
            : 'تم حفظ المنتج كمسودة بنجاح ويمكنك نشره لاحقاً.',
        });
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'حدث خطأ غير متوقع أثناء حفظ المنتج.';
        setFeedback({ type: 'error', message });
      } finally {
        setSubmittingAction(null);
      }
    },
    
    [form]
  );

  const cancel = useCallback(() => {
    router.push('/dashboard/products');
  }, [router]);

  const { items: completionItems, percentage: completionPercentage } = useMemo(
    () => computeProductCompletion(form),
    [form]
  );
  return {
    form,
    referenceData,
    errors,
    isDirty,
    feedback,
    submittingAction,
    completionItems,
    completionPercentage,
    actions: {
      updateField,
      setMasterPartMode,
      selectMasterPart,
      selectPartNumber,
      updateNewMasterPart,
      addCompatibility,
      removeCompatibility,
      addTechnicalSpec,
      updateTechnicalSpec,
      removeTechnicalSpec,
      selectBrand,
      generateSku,
      toggleChannel,
      addImages: imageHandlers.addFiles,
      removeImage: imageHandlers.removeImage,
      setPrimaryImage: imageHandlers.setPrimaryImage,
      updateImageAlt: imageHandlers.updateImageAlt,
      submit,
      cancel,
      resetForm,
      dismissFeedback: () => setFeedback(null),
    },
  };
}