'use client';

import React, { createContext, useContext, useState } from 'react';
import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import {
  YEMEN_CITIES,
  type WorkshopRegisterPayload,
  type WorkshopStepErrors,
} from '../types/workshop';

interface WorkshopRegisterContextType {
  formData: WorkshopRegisterPayload;
  fieldErrors: WorkshopStepErrors;
  loading: boolean;
  serverError: string | null;
  referenceCode: string;
  updateField: <K extends keyof WorkshopRegisterPayload>(
    field: K,
    value: WorkshopRegisterPayload[K]
  ) => void;
  toggleSpecialty: (specialtyId: string) => void;
  setAllSpecialties: (ids: string[]) => void;
  confirmMapLocation: (lat: number, lng: number, addressHint?: string) => void;
  validateStep2: () => boolean;
  validateStep3: () => boolean;
  submitWorkshop: () => Promise<boolean>;
}

const WorkshopRegisterContext = createContext<
  WorkshopRegisterContextType | undefined
>(undefined);

export const WorkshopRegisterProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState<WorkshopStepErrors>({});

  const defaultCity = YEMEN_CITIES[0];

  const [formData, setFormData] = useState<WorkshopRegisterPayload>({
    user_id: 1,
    workshop_name: '',
    workshop_specialties: [],
    workshop_specialty: '',
    commercial_register: '',
    cr_document_name: '',
    tax_number: '',
    tax_document_name: '',
    cr_expiry_date: '',
    city_id: defaultCity.id,
    address_text: '',
    latitude: defaultCity.lat,
    longitude: defaultCity.lng,
    is_location_confirmed: false,
    status: 'pending',
    has_mobile_service: false,
    preferred_catalog_lang: 'en',
    terms_confirmed: false,
  });

  const updateField = <K extends keyof WorkshopRegisterPayload>(
    field: K,
    value: WorkshopRegisterPayload[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field in fieldErrors) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) setServerError(null);
  };

  const toggleSpecialty = (specialtyId: string) => {
    setFormData((prev) => {
      const exists = prev.workshop_specialties.includes(specialtyId);
      const updated = exists
        ? prev.workshop_specialties.filter((id) => id !== specialtyId)
        : [...prev.workshop_specialties, specialtyId];
      return {
        ...prev,
        workshop_specialties: updated,
        workshop_specialty: updated.join(','),
      };
    });
    setFieldErrors((prev) => ({ ...prev, workshop_specialties: undefined }));
  };

  const setAllSpecialties = (ids: string[]) => {
    setFormData((prev) => ({
      ...prev,
      workshop_specialties: ids,
      workshop_specialty: ids.join(','),
    }));
    setFieldErrors((prev) => ({ ...prev, workshop_specialties: undefined }));
  };

  const confirmMapLocation = (
    lat: number,
    lng: number,
    addressHint?: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      latitude: Number(lat.toFixed(6)),
      longitude: Number(lng.toFixed(6)),
      is_location_confirmed: true,
      address_text:
        !prev.address_text && addressHint ? addressHint : prev.address_text,
    }));
    setFieldErrors((prev) => ({ ...prev, location: undefined }));
  };

  const validateStep2 = (): boolean => {
    const errors: WorkshopStepErrors = {};
    if (!formData.workshop_name || formData.workshop_name.trim().length < 3) {
      errors.workshop_name =
        'يرجى إدخال الاسم التجاري الرسمي للورشة (3 أحرف على الأقل)';
    }
    if (formData.workshop_specialties.length === 0) {
      errors.workshop_specialties =
        'يرجى اختيار تخصص فني واحد على الأقل من القائمة المنسدلة';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const errors: WorkshopStepErrors = {};
    if (!formData.city_id) {
      errors.city_id = 'يرجى اختيار المدينة';
    }
    if (!formData.address_text || formData.address_text.trim().length < 6) {
      errors.address_text =
        'يرجى كتابة العنوان التفصيلي وأقرب معلم لتوجيه مندوبي التوصيل';
    }
    if (!formData.is_location_confirmed) {
      errors.location =
        'يرجى تأكيد موقع الورشة على الخريطة التفاعلية أعلاه لضمان سرعة التوصيل';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep4 = (): boolean => {
    const errors: WorkshopStepErrors = {};
    if (
      !formData.commercial_register ||
      formData.commercial_register.trim().length < 4
    ) {
      errors.commercial_register =
        'رقم السجل التجاري مطلوب لاعتماد حساب قطاع الأعمال (B2B)';
    }

    if (!formData.cr_expiry_date) {
      errors.cr_expiry_date = 'يرجى تحديد تاريخ انتهاء السجل التجاري';
    } else {
      const today = new Date().toISOString().split('T')[0];
      if (formData.cr_expiry_date <= today) {
        errors.cr_expiry_date =
          'تاريخ السجل التجاري منتهٍ؛ يرجى إدخال سجل ساري المفعول';
      }
    }

    if (!formData.cr_document_name) {
      errors.cr_document =
        'يرجى إرفاق نسخة واضحة من السجل التجاري للورشة';
    }

    const cleanTax = (formData.tax_number || '').replace(/\D/g, '');
    if (cleanTax.length < 7 || cleanTax.length > 15) {
      errors.tax_number =
        'يرجى إدخال رقم ضريبي صحيح (من 7 إلى 15 رقماً) لإصدار الفواتير الضريبية';
    }

    if (!formData.terms_confirmed) {
      errors.terms_confirmed =
        'يرجى الإقرار بصحة البيانات والوثائق التجارية المرفقة';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submitWorkshop = async (): Promise<boolean> => {
    if (!validateStep4()) return false;

    setLoading(true);
    setServerError(null);

    try {
      const payload = {
        user_id: formData.user_id,
        workshop_name: formData.workshop_name.trim(),
        commercial_register: formData.commercial_register.trim(),
        tax_number: formData.tax_number.trim(),
        cr_expiry_date: formData.cr_expiry_date,
        city_id: formData.city_id,
        address_text: formData.address_text.trim(),
        latitude: formData.latitude,
        longitude: formData.longitude,
        status: 'pending',
        workshop_specialty: formData.workshop_specialties.join(','),
        has_mobile_service: formData.has_mobile_service,
        created_at: new Date().toISOString(),
      };

      await apiRequest(API_ENDPOINTS.workshops, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setReferenceCode(
        `#WRK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
      );
      return true;
    } catch (err: any) {
      setServerError(
        err.message ||
          'تعذّر إرسال ملف الورشة حالياً. تأكد من تشغيل الخادم وحاول مجدداً.'
      );
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <WorkshopRegisterContext.Provider
      value={{
        formData,
        fieldErrors,
        loading,
        serverError,
        referenceCode,
        updateField,
        toggleSpecialty,
        setAllSpecialties,
        confirmMapLocation,
        validateStep2,
        validateStep3,
        submitWorkshop,
      }}
    >
      {children}
    </WorkshopRegisterContext.Provider>
  );
};

export const useRegisterWorkshop = () => {
  const ctx = useContext(WorkshopRegisterContext);
  if (!ctx) {
    throw new Error(
      'useRegisterWorkshop must be used within a WorkshopRegisterProvider'
    );
  }
  return ctx;
};