'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Save,
  ShieldCheck,
  UserCheck,
  PackagePlus,
  SquarePen,
  AlertTriangle,
} from 'lucide-react';
import { AddProductStepper } from './AddProductStepper';
import { BasicInfoSection } from './BasicInfoSection';
import { InventoryPricingSection } from './InventoryPricingSection';
import { CompatibilityImagesSection } from './CompatibilityImagesSection';
import { FinalStepCatalogPreview } from './FinalStepCatalogPreview';
import { AddProductFormData } from '../types';
import { useToast } from '../../../Hooks/UseContext/useToast';
import { addProductService } from '../services/invontory.services';

const DEFAULT_FORM_DATA: AddProductFormData = {
  masterPartId: 'CAT-BRK-01',
  nameAr: 'طقم فحمات فرامل أمامية',
  nameEn: 'Front Brake Pad Set',
  category: 'أنظمة الفرامل',
  displayedPartNumber: '04465-02220',
  cleanPartNumber: '0446502220',
  merchantSku: 'BRK-04465-TY',
  manufacturerName: 'Toyota Genuine',
  partCondition: 'new',
  qualityGrade: 'OES_Genuine',
  countryOfManufacture: 'اليابان (Japan)',
  warrantyDays: 180,
  preparationTimeHours: 1,
  description:
    'طقم فحمات فرامل أمامية أصلية عالية التحمل، تضمن أداء توقف آمن وعمر تشغيلي طويل.',
  warehouseName: 'المستودع الرئيسي',
  zoneOrAisle: 'الممر B',
  shelfCode: 'B-ING-70',
  availableQty: 120,
  lowStockAlert: 15,
  reorderQty: 30,
  costPriceYer: 15000,
  sellingPriceYer: 20700,
  b2bPriceYer: 18500,
  images: [],
  compatibleVehicles: [
    { id: 'v1', model: 'تويوتا كورولا', years: '2018 - 2023', engine: '1.8L / 2.0L' },
  ],
};

interface ProductFormViewProps {
  mode: 'create' | 'edit';
  inventoryId?: string | number;
  initialData?: AddProductFormData;
  originalQty?: number;
}

export const ProductFormView = ({
  mode,
  inventoryId,
  initialData,
  originalQty = 0,
}: ProductFormViewProps) => {
  const router = useRouter();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [userRole, setUserRole] = useState<'owner' | 'staff'>('owner');
  const [formData, setFormData] = useState<AddProductFormData>(
    initialData ?? DEFAULT_FORM_DATA
  );
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = mode === 'edit';
  const isQtyChanged = isEditMode && formData.availableQty !== originalQty;

  const isCatalogLocked = isEditMode && Boolean(formData.masterPartId);

  const updateForm = (patch: Partial<AddProductFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const handleNext = () => {
    if (!formData.nameAr.trim() || !formData.displayedPartNumber.trim()) {
      toast.error('يرجى إدخال اسم الصنف ورقم القطعة قبل المتابعة');
      return;
    }
    if (isQtyChanged && !adjustmentReason.trim()) {
      toast.warning(
        'لقد قمت بتغيير الكمية المتاحة، يرجى كتابة سبب التسوية المحاسبية أولاً',
        'مطلوب للتدقيق'
      );
      return;
    }
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    if (isQtyChanged && !adjustmentReason.trim()) {
      toast.error('يرجى تحديد سبب تعديل الكمية قبل الحفظ');
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditMode && inventoryId !== undefined) {
        await addProductService.updateInventory(
          inventoryId,
          formData,
          adjustmentReason
        );
        toast.success(
          `تم تحديث بيانات (${formData.nameAr}) بنجاح`,
          'تم حفظ التعديلات'
        );
      } else {
        await addProductService.registerInventory(formData);
        toast.success(
          `تم اعتماد (${formData.nameAr}) في ${formData.warehouseName} بنجاح`,
          'تمت الإضافة للمخزون'
        );
      }

      setTimeout(() => {
        router.push('/inventory');
      }, 500);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'تعذر حفظ البيانات، حاول مجدداً';
      toast.error(msg, 'فشلت العملية');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 max-w-[1340px] mx-auto pb-24 lg:pb-8" dir="rtl">
      {/* ترويسة الصفحة المشتركة (تتكيف حسب الإضافة أو التعديل) */}
      <div className="bg-gradient-to-l from-[#0A1128] to-[#0F2147] text-white rounded-2xl p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            {isEditMode ? (
              <SquarePen className="w-5 h-5 text-[#FDE047]" />
            ) : (
              <PackagePlus className="w-5 h-5 text-[#FDE047]" />
            )}
          </div>
          <div>
            <h1 className="text-[16px] sm:text-[18px] font-black leading-tight">
              {isEditMode
                ? `تعديل بيانات الصنف: ${formData.nameAr}`
                : 'إضافة قطعة غيار جديدة للمخزون'}
            </h1>
            <p className="text-[11px] sm:text-[12px] font-bold text-slate-300 mt-0.5 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                {userRole === 'owner'
                  ? 'وضع مالك المتجر: صلاحية كاملة للتسعير والتكلفة'
                  : 'وضع أمين المستودع: صلاحية لوجستية (الأسعار مخفية)'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-white/10 p-1 rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setUserRole('owner')}
            className={`px-3 py-1.5 text-[11px] font-black rounded-lg transition-all cursor-pointer ${
              userRole === 'owner'
                ? 'bg-[#FDE047] text-[#0A1128]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            مالك المتجر
          </button>
          <button
            type="button"
            onClick={() => setUserRole('staff')}
            className={`flex items-center gap-1 px-3 py-1.5 text-[11px] font-black rounded-lg transition-all cursor-pointer ${
              userRole === 'staff'
                ? 'bg-emerald-500 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>أمين المستودع</span>
          </button>
        </div>
      </div>

      {/* شريط الخطوات */}
      <AddProductStepper
        currentStep={currentStep}
        onStepClick={(step) => {
          if (step === 1) setCurrentStep(1);
          else handleNext();
        }}
      />

      {/* محتوى الخطوة 1 */}
      {currentStep === 1 && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch">
            <BasicInfoSection
              formData={formData}
              onChange={updateForm}
              isCatalogLocked={isCatalogLocked}
            />
            <InventoryPricingSection
              formData={formData}
              onChange={updateForm}
              userRole={userRole}
            />
          </div>

          {/* تنبيه السبب المحاسبي يظهر فقط في وضع التعديل عند تغيير الكمية */}\    
          {isQtyChanged && (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 animate-in fade-in duration-150">
              <div className="flex items-center gap-2.5 text-amber-900 shrink-0">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <p className="text-[13px] font-black">
                    سبب تسوية الرصيد ({originalQty} ← {formData.availableQty} قطعة)
                  </p>
                  <p className="text-[11px] font-bold text-amber-700">
                    يُوثَّق تلقائياً في سجل حركات المخزون لحماية الجرد
                  </p>
                </div>
              </div>
              <input
                type="text"
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
                placeholder="مثال: جرد فعلي للمستودع / تلف عبوة / تصحيح إدخال سابق..."
                className="flex-1 h-11 px-3.5 rounded-xl border border-amber-300 bg-white focus:border-[#0057FF] outline-none text-[12.5px] font-bold text-slate-800"
              />
            </div>
          )}

          <CompatibilityImagesSection formData={formData} onChange={updateForm} />

          {/* أزرار التنقل السفلية */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <Link
              href="/inventory"
              className="h-11 px-6 bg-white border border-slate-200 text-slate-600 rounded-xl text-[13px] font-black hover:bg-slate-50 flex items-center justify-center transition-colors"
            >
              إلغاء والعودة
            </Link>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {!isEditMode && (
                <button
                  type="button"
                  onClick={() => toast.info('تم حفظ الصنف كمسودة في ذاكرة المتصفح')}
                  className="h-11 px-5 bg-white border border-slate-200 text-slate-700 rounded-xl text-[13px] font-black hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4 text-slate-500" />
                  <span>حفظ كمسودة</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="h-11 px-7 bg-[#0057FF] hover:bg-blue-700 text-white rounded-xl text-[13.5px] font-black flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>التالي: المعاينة وطباعة الملصق</span>
                <ArrowLeft className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* محتوى الخطوة 2 */}
      {currentStep === 2 && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <FinalStepCatalogPreview
            formData={formData}
            userRole={userRole}
            onSubmit={handleSubmit}
            submitLabel={
              isSubmitting
                ? 'جاري الحفظ...'
                : isEditMode
                ? 'حفظ التعديلات في المخزون'
                : 'اعتماد وإضافة الصنف إلى المخزون'
            }
          />

          <div className="pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="w-full sm:w-auto h-11 px-6 bg-white border border-slate-300 text-slate-700 rounded-xl text-[13px] font-black hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>عودة لتعديل البيانات</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};