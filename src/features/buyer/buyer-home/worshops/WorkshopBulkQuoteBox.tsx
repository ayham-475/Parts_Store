'use client';

import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Send,
  Car,
  ImagePlus,
  CheckCircle2,
  AlertCircle,
  Hash,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useToast } from "../../../../Hooks/UseContext/useToast"

export interface BulkQuoteLineItem {
  id: string;
  partName: string;
  qty: number;
  preferredCondition: 'new_oem' | 'new_aftermarket' | 'used_salvage' | 'any';
}

export interface WorkshopVehiclePreset {
  id: string;
  label: string;
  vin: string;
  customerName: string;
}

export interface SubmittedBulkRfqPayload {
  vehicleLabel: string;
  vinNumber: string;
  items: BulkQuoteLineItem[];
  notes: string;
  attachmentNames: string[];
}

export interface WorkshopBulkQuoteBoxProps {
  vehicles?: WorkshopVehiclePreset[];
  onSubmitBulkRfq?: (payload: SubmittedBulkRfqPayload) => Promise<void> | void;
}

const DEFAULT_WORKSHOP_VEHICLES: WorkshopVehiclePreset[] = [
  {
    id: 'v-1',
    label: 'تويوتا هايلكس 2022 (2.7L)',
    vin: 'MROEX8CD4N0128841',
    customerName: 'صالح الهمداني - رافعة 1',
  },
  {
    id: 'v-2',
    label: 'هيونداي سنتافي 2019 (2.4L)',
    vin: 'KMHS381BDKU109422',
    customerName: 'مازن السقاف - رافعة 2',
  },
  {
    id: 'v-3',
    label: 'تويوتا برادو 2020 (4.0L V6)',
    vin: 'JTEBU3FJ5LK194021',
    customerName: 'سيارة صيانة الورشة',
  },
];

const CONDITION_LABELS: Record<BulkQuoteLineItem['preferredCondition'], string> = {
  any: 'أي حالة متوفرة',
  new_oem: 'جديد أصلي',
  new_aftermarket: 'جديد بديل',
  used_salvage: 'تشليح نظيف',
};

export function WorkshopBulkQuoteBox({
  vehicles = DEFAULT_WORKSHOP_VEHICLES,
  onSubmitBulkRfq,
}: WorkshopBulkQuoteBoxProps) {
  const { toast } = useToast();

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    vehicles[0]?.id ?? 'custom'
  );
  const [vehicleLabel, setVehicleLabel] = useState<string>(
    vehicles[0]?.label ?? ''
  );
  const [vinNumber, setVinNumber] = useState<string>(vehicles[0]?.vin ?? '');
  const [notes, setNotes] = useState<string>('');
  const [attachmentNames, setAttachmentNames] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [lastSubmittedCode, setLastSubmittedCode] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [lineItems, setLineItems] = useState<BulkQuoteLineItem[]>([
    { id: 'line-1', partName: '', qty: 1, preferredCondition: 'new_oem' },
    { id: 'line-2', partName: '', qty: 1, preferredCondition: 'any' },
  ]);

  const handlePresetChange = (presetId: string) => {
    setSelectedPresetId(presetId);
    setFormError(null);
    if (presetId === 'custom') {
      setVehicleLabel('');
      setVinNumber('');
      return;
    }
    const found = vehicles.find((v) => v.id === presetId);
    if (found) {
      setVehicleLabel(found.label);
      setVinNumber(found.vin);
    }
  };

  const addLineItem = () => {
    setLineItems((prev) => [
      ...prev,
      {
        id: `line-${Date.now()}-${prev.length + 1}`,
        partName: '',
        qty: 1,
        preferredCondition: 'any',
      },
    ]);
  };

  const removeLineItem = (id: string) => {
    if (lineItems.length <= 1) return;
    setLineItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateLineItem = <K extends keyof BulkQuoteLineItem>(
    id: string,
    field: K,
    value: BulkQuoteLineItem[K]
  ) => {
    if (formError) setFormError(null);
    setLineItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setAttachmentNames((prev) => [
      ...prev,
      ...files.map((f) => f.name).slice(0, 4 - prev.length),
    ]);
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validItems = lineItems.filter((item) => item.partName.trim().length > 0);
    if (!vehicleLabel.trim()) {
      setFormError('يرجى تحديد سيارة العميل أو كتابة نوع وموديل المركبة.');
      return;
    }
    if (validItems.length === 0) {
      setFormError('أدخل اسم قطعة واحدة على الأقل في القائمة.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmitBulkRfq?.({
        vehicleLabel: vehicleLabel.trim(),
        vinNumber: vinNumber.trim().toUpperCase(),
        items: validItems,
        notes: notes.trim(),
        attachmentNames,
      });

      const generatedCode = `RFQ-${Math.floor(1000 + Math.random() * 9000)}`;
      setLastSubmittedCode(generatedCode);
      toast.success(
        `تم إرسال قائمة من (${validItems.length}) قطع إلى الموردين المختصين`,
        `رقم الطلب: ${generatedCode}`
      );

      // تصفير الأسطر لطلب جديد سريع
      setLineItems([
        { id: `line-${Date.now()}-1`, partName: '', qty: 1, preferredCondition: 'new_oem' },
      ]);
      setNotes('');
      setAttachmentNames([]);
    } catch {
      setFormError('تعذر إرسال طلب التسعير حالياً، يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const validPartsCount = lineItems.filter((i) => i.partName.trim()).length;

  return (
    <section className="py-6 sm:py-8 font-sans" dir="rtl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_14px_40px_rgba(15,23,42,0.05)] overflow-hidden">
          {/* الشريط العلوي للأداة */}
          <div className="bg-gradient-to-l from-[#0A1128] via-[#0F1E45] to-[#0A1128] px-5 sm:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#FDE047]/15 border border-[#FDE047]/40 flex items-center justify-center text-[#FDE047] shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-black text-white">
                    طلب قائمة قطع كاملة دفعة واحدة (Bulk RFQ)
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10.5px] font-black">
                    متوسط رد التجار: 12 دقيقة
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-300 mt-1">
                  اكتب جميع القطع المطلوبة لسيارة العميل وأرفق رقم الشاصي، وستصلك عروض أسعار الجملة في جدول مقارنة موحد.
                </p>
              </div>
            </div>

            {lastSubmittedCode && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs font-black shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>آخر طلب مُرسل: {lastSubmittedCode} (بانتظار العروض)</span>
              </div>
            )}
          </div>

          {/* نموذج الإدخال السريع */}
          <form onSubmit={handleSubmit} className="p-5 sm:p-8 space-y-6">
            {/* الصف الأول: اختيار السيارة + رقم الشاصي VIN */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/70">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-black text-slate-700 mb-1.5">
                  <Car className="w-4 h-4 text-[#0057FF]" />
                  <span>اختر من سيارات الورشة</span>
                </label>
                <select
                  value={selectedPresetId}
                  onChange={(e) => handlePresetChange(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-extrabold text-slate-900 focus:outline-none focus:border-[#0057FF]"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label} ({v.customerName})
                    </option>
                  ))}
                  <option value="custom">+ إدخال سيارة أخرى يدوياً</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-black text-slate-700 mb-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>المركبة والموديل *</span>
                </label>
                <input
                  type="text"
                  value={vehicleLabel}
                  onChange={(e) => setVehicleLabel(e.target.value)}
                  placeholder="مثال: تويوتا كامري 2021 2.5L"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-[#0057FF]"
                />
              </div>

              <div>
                <label className="flex items-center justify-between text-xs font-black text-slate-700 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Hash className="w-4 h-4 text-emerald-600" />
                    <span>رقم الشاصي (VIN)</span>
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">
                    يضمن مطابقة 100%
                  </span>
                </label>
                <input
                  type="text"
                  dir="ltr"
                  maxLength={17}
                  value={vinNumber}
                  onChange={(e) => setVinNumber(e.target.value.toUpperCase())}
                  placeholder="MROEX8CD4N0128841"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-mono font-bold text-slate-900 uppercase focus:outline-none focus:border-[#0057FF]"
                />
              </div>
            </div>

            {/* الصف الثاني: أسطر القطع المطلوبة */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-black text-slate-800 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#0057FF]" />
                  <span>قائمة القطع المطلوبة ({validPartsCount} جاهزة للإرسال)</span>
                </span>

                <button
                  type="button"
                  onClick={addLineItem}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0057FF] text-xs font-black transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>إضافة سطر قطعة</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {lineItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 gap-2.5 items-center bg-slate-50/60 p-2.5 rounded-2xl border border-slate-200/70"
                  >
                    <div className="col-span-12 sm:col-span-6 flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-slate-200/80 text-slate-700 text-xs font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={item.partName}
                        onChange={(e) =>
                          updateLineItem(item.id, 'partName', e.target.value)
                        }
                        placeholder="اسم القطعة أو رقمها (مثال: صدام أمامي، شمعة يمين، رديتر ماء...)"
                        className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-[#0057FF]"
                      />
                    </div>

                    <div className="col-span-4 sm:col-span-2">
                      <div className="flex items-center bg-white border border-slate-200 rounded-xl h-10 px-2.5">
                        <span className="text-[11px] font-bold text-slate-400 ml-1.5">
                          الكمية:
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          value={item.qty}
                          onChange={(e) =>
                            updateLineItem(
                              item.id,
                              'qty',
                              Math.max(1, Number(e.target.value) || 1)
                            )
                          }
                          className="w-full text-center text-xs sm:text-sm font-black text-slate-900 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <select
                        value={item.preferredCondition}
                        onChange={(e) =>
                          updateLineItem(
                            item.id,
                            'preferredCondition',
                            e.target.value as BulkQuoteLineItem['preferredCondition']
                          )
                        }
                        className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-slate-700 focus:outline-none focus:border-[#0057FF]"
                      >
                        {Object.entries(CONDITION_LABELS).map(([val, label]) => (
                          <option key={val} value={val}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-2 sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeLineItem(item.id)}
                        disabled={lineItems.length <= 1}
                        aria-label="حذف السطر"
                        className="w-10 h-10 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* الصف الثالث: ملاحظات + إرفاق صور + زر الإرسال */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pt-2 border-t border-slate-100">
              <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ملاحظات إضافية للتجار (مثل: اللون المطلوب، مواصفات أمريكي/خليجي، عاجل...)"
                  className="flex-1 h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-[#0057FF]"
                />

                <label className="h-11 px-4 rounded-xl border border-dashed border-slate-300 hover:border-[#0057FF] bg-slate-50 hover:bg-blue-50/50 text-slate-700 hover:text-[#0057FF] text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0">
                  <ImagePlus className="w-4 h-4" />
                  <span>
                    {attachmentNames.length > 0
                      ? `مرفق (${attachmentNames.length}) صور`
                      : 'إرفاق صور القطع'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileAttach}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="h-12 px-7 rounded-xl bg-gradient-to-l from-[#F59E0B] to-[#FDE047] hover:from-[#D97706] hover:to-[#FACC15] text-[#0A1128] font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'جاري إرسال الطلب للموردين...'
                    : `إرسال طلب التسعير (${validPartsCount})`}
                </span>
              </button>
            </div>

            {formError && (
              <div className="flex items-center gap-2 text-xs font-extrabold text-rose-600 bg-rose-50 border border-rose-200 px-4 py-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}