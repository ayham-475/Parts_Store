'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { MasterPartCompatibilityCard } from '../../../../features/inventory/AddProduct/components/MasterPartCompatibilityCard';
import { ProductCommercialInfoCard } from '../../../../features/inventory/AddProduct/components/ProductCommercialInfoCard';
import { PricingAndInventoryCard } from '../../../../features/inventory/AddProduct/components/PricingAndInventoryCard';
import { ProductImagesCard } from '../../../../features/inventory/AddProduct/components/ProductImagesCard';
import { PublishStatusCard } from '../../../../features/inventory/AddProduct/components/PublishStatusCard';
import {
  CompletionSummaryCard,
  type CompletionItem,
} from '../../../../features/inventory/AddProduct/components/CompletionSummaryCard';
import { EXISTING_MASTER_PARTS } from '../../../../features/inventory/AddProduct/mockData';
import type {
  AddProductFormState,
  FormValidationErrors,
  MasterPartMode,
  MasterPartRecord,
} from '../../../../features/inventory/AddProduct/types';

// صور معاينة افتراضية خفيفة (يمكن حذفها أو استبدالها بصور فعلية عند الرفع)
const DEFAULT_PREVIEW_SVG = (label: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
      <rect width="240" height="240" fill="#F8FAFB"/>
      <rect x="38" y="72" width="164" height="96" rx="22" fill="#334155"/>
      <rect x="52" y="88" width="136" height="64" rx="14" fill="#1E293B"/>
      <text x="120" y="198" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#64748B">${label}</text>
    </svg>`
  )}`;

const INITIAL_FORM_STATE: AddProductFormState = {
  master_part_mode: 'existing',
  selected_master_part_id: EXISTING_MASTER_PARTS[0].id,
  selected_part_number_id: EXISTING_MASTER_PARTS[0].part_numbers[0].id,
  new_master_part: {
    category_id: '',
    name_ar: '',
    name_en: '',
    description: '',
    is_universal: false,
    part_numbers: [],
    compatibilities: [],
  },
  product_name_ar: 'فحمات فرامل أمامية أصلية - تويوتا كامري 2018-2023',
  product_name_en: 'Front Brake Pads - Toyota Camry 2018-2023',
  part_brand_id: 1,
  sku: 'SKU-BRK-CAM18',
  origin_country: 'اليابان (Japan)',
  warranty_days: 30,
  part_condition: 'new_original',
  quality_grade: 'genuine',
  product_description: '',
  price_yer: '48000',
  compare_at_price_yer: '54000',
  quantity_on_hand: '45',
  low_stock_threshold: '5',
  shelf_location: 'رف A-12 / رف علوي',
  initial_movement_type: 'purchase_receipt',
  initial_movement_note: 'توريد افتتاحية - شحنة ديسمبر / فاتورة #PUR-9042',
  images: [
    {
      id: 'demo-img-1',
      image_url: DEFAULT_PREVIEW_SVG('منظور أمامي'),
      alt_text: 'فحمات فرامل أمامية أصلية - صورة رئيسية',
      sort_order: 0,
      is_primary: true,
    },
    {
      id: 'demo-img-2',
      image_url: DEFAULT_PREVIEW_SVG('منظور جانبي'),
      alt_text: 'فحمات فرامل أمامية - زاوية ثانية',
      sort_order: 1,
      is_primary: false,
    },
    {
      id: 'demo-img-3',
      image_url: DEFAULT_PREVIEW_SVG('العبوة الأصلية'),
      alt_text: 'فحمات فرامل أمامية - العبوة',
      sort_order: 2,
      is_primary: false,
    },
  ],
  is_active: true,
  channels: {
    online_store: true,
    pos: true,
  },
};

export default function AddProductPage() {
  const router = useRouter();
  const [form, setForm] = useState<AddProductFormState>(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [ , setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const updateField = <K extends keyof AddProductFormState>(
    field: K,
    value: AddProductFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleModeChange = (mode: MasterPartMode) => {
    setForm((prev) => ({ ...prev, master_part_mode: mode }));
    setErrors((prev) => ({ ...prev, master_part: undefined }));
  };

  const handleSelectMasterPart = (part: MasterPartRecord) => {
    setForm((prev) => ({
      ...prev,
      selected_master_part_id: part.id,
      selected_part_number_id: part.part_numbers[0]?.id ?? null,
      product_name_ar: part.name_ar,
      product_name_en: part.name_en,
      sku: `SKU-${part.sku_prefix}`,
    }));
    setErrors((prev) => ({ ...prev, master_part: undefined }));
  };

  const handleAutoGenerateSku = () => {
    const selected = EXISTING_MASTER_PARTS.find(
      (p) => p.id === form.selected_master_part_id
    );
    const prefix = selected ? selected.sku_prefix : 'PRT';
    const randomCode = Math.floor(100 + Math.random() * 900);
    updateField('sku', `SKU-${prefix}-${randomCode}`);
  };

  const handleAddFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter((f) => f.size <= 5 * 1024 * 1024);
    if (fileArray.length === 0) return;

    setForm((prev) => {
      const hasPrimary = prev.images.some((img) => img.is_primary);
      const newItems = fileArray.map((file, idx) => ({
        id: `img-${Date.now()}-${idx}`,
        image_url: URL.createObjectURL(file),
        file,
        alt_text: prev.product_name_ar || file.name,
        sort_order: prev.images.length + idx,
        is_primary: !hasPrimary && idx === 0,
      }));
      return {
        ...prev,
        images: [...prev.images, ...newItems],
      };
    });
  };

  const handleSetPrimaryImage = (imageId: string) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img) => ({
        ...img,
        is_primary: img.id === imageId,
      })),
    }));
  };

  const handleRemoveImage = (imageId: string) => {
    setForm((prev) => {
      const remaining = prev.images.filter((img) => img.id !== imageId);
      const hasPrimary = remaining.some((img) => img.is_primary);
      if (!hasPrimary && remaining.length > 0) {
        remaining[0] = { ...remaining[0], is_primary: true };
      }
      return {
        ...prev,
        images: remaining.map((img, i) => ({ ...img, sort_order: i })),
      };
    });
  };

  const validateForm = (): boolean => {
    const nextErrors: FormValidationErrors = {};

    if (form.master_part_mode === 'existing') {
      if (!form.selected_master_part_id) {
        nextErrors.master_part = 'يرجى اختيار قطعة مرجعية مسجلة أو إنشاء قطعة جديدة';
      }
    } else {
      if (!form.new_master_part.category_id || !form.new_master_part.name_ar.trim()) {
        nextErrors.master_part = 'يرجى إدخال تصنيف القطعة واسمها المرجعي بالعربية';
      } else if (
        !form.new_master_part.is_universal &&
        form.new_master_part.compatibilities.length === 0
      ) {
        nextErrors.master_part =
          'يرجى إضافة توافق واحد على الأقل مع السيارات أو تفعيل خيار قطعة عامة';
      }
    }

    if (!form.product_name_ar.trim()) {
      nextErrors.product_name_ar = 'اسم المنتج التجاري بالعربية مطلوب';
    }

    if (!form.sku.trim()) {
      nextErrors.sku = 'رمز التخزين (SKU) مطلوب وفريد';
    }

    const price = Number(form.price_yer);
    if (!form.price_yer || Number.isNaN(price) || price < 0) {
      nextErrors.price_yer = 'يرجى إدخال سعر بيع صحيح بالريال اليمني';
    }

    if (form.compare_at_price_yer.trim() !== '') {
      const comparePrice = Number(form.compare_at_price_yer);
      if (Number.isNaN(comparePrice) || comparePrice < price) {
        nextErrors.compare_at_price_yer =
          'السعر قبل الخصم يجب أن يكون أكبر من أو يساوي سعر البيع';
      }
    }

    const qty = Number(form.quantity_on_hand);
    if (form.quantity_on_hand !== '' && (Number.isNaN(qty) || qty < 0)) {
      nextErrors.quantity_on_hand = 'الكمية الافتتاحية لا يمكن أن تكون سالبة';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (publishNow: boolean) => {
    setFeedback(null);
    if (!validateForm()) {
      setFeedback({
        type: 'error',
        message: 'يرجى استكمال الحقول الإلزامية الموضحة باللون الأحمر قبل الحفظ.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        master_part_mode: form.master_part_mode,
        master_part_id:
          form.master_part_mode === 'existing' ? form.selected_master_part_id : null,
        part_number_id:
          form.master_part_mode === 'existing' ? form.selected_part_number_id : null,
        new_master_part:
          form.master_part_mode === 'new' ? form.new_master_part : undefined,
        product: {
          sku: form.sku.trim(),
          product_name_ar: form.product_name_ar.trim(),
          product_name_en: form.product_name_en.trim() || null,
          part_brand_id: form.part_brand_id || null,
          part_condition: form.part_condition,
          quality_grade: form.quality_grade,
          price_yer: Number(form.price_yer),
          compare_at_price_yer: form.compare_at_price_yer
            ? Number(form.compare_at_price_yer)
            : null,
          origin_country: form.origin_country.trim() || null,
          warranty_days: form.warranty_days,
          product_description: form.product_description.trim() || null,
          is_active: publishNow ? form.is_active : false,
          published_at: publishNow && form.is_active ? new Date().toISOString() : null,
        },
        inventory: {
          quantity_on_hand: Number(form.quantity_on_hand) || 0,
          quantity_reserved: 0,
          low_stock_threshold: Number(form.low_stock_threshold) || 0,
          shelf_location: form.shelf_location.trim() || null,
        },
        initial_movement:
          (Number(form.quantity_on_hand) || 0) > 0
            ? {
                movement_type: form.initial_movement_type,
                quantity_delta: Number(form.quantity_on_hand),
                reserved_delta: 0,
                quantity_on_hand_after: Number(form.quantity_on_hand),
                quantity_reserved_after: 0,
                notes: form.initial_movement_note.trim() || null,
              }
            : null,
        images: form.images.map((img, idx) => ({
          image_url: img.image_url,
          alt_text: img.alt_text,
          sort_order: idx,
          is_primary: img.is_primary,
        })),
      };

      // جاهز للربط المباشر مع Django API (POST /api/products/)
      console.log('Add Product Atomic Payload:', payload);
      await new Promise((resolve) => setTimeout(resolve, 500));

      setFeedback({
        type: 'success',
        message: publishNow
          ? 'تم حفظ ونشر المنتج وتهيئة المخزون الافتتاحي بنجاح.'
          : 'تم حفظ المنتج كمسودة بنجاح ويمكنك نشره لاحقاً.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // حساب اكتمال الأقسام الخمسة لبطاقة الملخص
  const completionItems: CompletionItem[] = useMemo(() => {
    const masterDone =
      form.master_part_mode === 'existing'
        ? Boolean(form.selected_master_part_id)
        : Boolean(
            form.new_master_part.category_id &&
              form.new_master_part.name_ar.trim() &&
              (form.new_master_part.is_universal ||
                form.new_master_part.compatibilities.length > 0)
          );

    const commercialDone = Boolean(
      form.product_name_ar.trim() && form.sku.trim()
    );

    const priceVal = Number(form.price_yer);
    const compareVal = form.compare_at_price_yer
      ? Number(form.compare_at_price_yer)
      : null;
    const pricingDone =
      Boolean(form.price_yer) &&
      !Number.isNaN(priceVal) &&
      priceVal >= 0 &&
      (compareVal === null || compareVal >= priceVal);

    const imagesDone = form.images.length > 0;

    const shelfAndReceiptDone = Boolean(
      form.shelf_location.trim() &&
        ((Number(form.quantity_on_hand) || 0) === 0 ||
          form.initial_movement_note.trim())
    );

    return [
      {
        id: 'master',
        label: 'القطعة المرجعية والتوافق',
        completed: masterDone,
        targetSectionId: 'section-master-part',
      },
      {
        id: 'commercial',
        label: 'البيانات التجارية والرمز',
        completed: commercialDone,
        targetSectionId: 'section-commercial-info',
      },
      {
        id: 'pricing',
        label: 'التسعير والمخزون الأولي',
        completed: pricingDone,
        targetSectionId: 'section-pricing-inventory',
      },
      {
        id: 'images',
        label: 'الصور والوسائط',
        completed: imagesDone,
        targetSectionId: 'section-images',
      },
      {
        id: 'shelf',
        label: 'موقع الرف والتوريد',
        completed: shelfAndReceiptDone,
        targetSectionId: 'section-shelf-receipt',
      },
    ];
  }, [form]);

  return (
    <div
      dir="rtl"
      className="min-h-full flex-1 bg-[#F5F7F8] flex flex-col pb-24 lg:pb-10"
    >
      {/* الشريط العلوي */}
   
      {/* مساحة العمل الرئيسية */}
      <main className="p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5">
        {feedback && (
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl border text-[13px] font-bold ${
              feedback.type === 'success'
                ? 'bg-[#EBF7F2] border-[#BDE2D4] text-[#0D6B54]'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />
            ) : (
              <AlertCircle className="w-4.5 h-4.5 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* شبكة العمودين (8 أعمدة للإدخال يميناً + 4 أعمدة للوسائط والنشر والملخص يساراً) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* العمود الأيمن: البطاقات الثلاث الرئيسية */}
          <div className="xl:col-span-8 space-y-5">
            <MasterPartCompatibilityCard
              form={form}
              error={errors.master_part}
              onModeChange={handleModeChange}
              onSelectMasterPart={handleSelectMasterPart}
              onSelectPartNumber={(id) =>
                updateField('selected_part_number_id', id)
              }
              onUpdateNewMasterPart={(patch) =>
                setForm((prev) => ({
                  ...prev,
                  new_master_part: { ...prev.new_master_part, ...patch },
                }))
              }
            />

            <ProductCommercialInfoCard
              form={form}
              errors={errors}
              onChange={updateField}
              onAutoGenerateSku={handleAutoGenerateSku}
            />

            <PricingAndInventoryCard
              form={form}
              errors={errors}
              onChange={updateField}
            />
          </div>

          {/* العمود الأيسر: الصور + حالة النشر + ملخص الاكتمال */}
          <aside className="xl:col-span-4 space-y-5 xl:sticky xl:top-24">
            <ProductImagesCard
              images={form.images}
              onAddFiles={handleAddFiles}
              onSetPrimary={handleSetPrimaryImage}
              onRemoveImage={handleRemoveImage}
              onUpdateAlt={(imageId, altText) =>
                setForm((prev) => ({
                  ...prev,
                  images: prev.images.map((img) =>
                    img.id === imageId ? { ...img, alt_text: altText } : img
                  ),
                }))
              }
            />

            <PublishStatusCard
              isActive={form.is_active}
              channels={form.channels}
              onToggleActive={(val) => updateField('is_active', val)}
              onToggleChannel={(ch) =>
                setForm((prev) => ({
                  ...prev,
                  channels: {
                    ...prev.channels,
                    [ch]: !prev.channels[ch],
                  },
                }))
              }
            />

            <CompletionSummaryCard items={completionItems} />
          </aside>
        </div>
      </main>
    </div>
  );
}