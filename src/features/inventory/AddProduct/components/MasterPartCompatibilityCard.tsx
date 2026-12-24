'use client';
import React, { useMemo, useState } from 'react';
import {
  Search,
  CheckCircle2,
  Plus,
  Trash2,
  Package,
  Car,
  AlertCircle,
  Hash,
} from 'lucide-react';

import {
  EXISTING_MASTER_PARTS,
  PART_CATEGORIES,
  VEHICLE_HIERARCHY,
} from '../mockData';
import {
  normalizePartNumber,
  type AddProductFormState,
  type CompatibilityItem,
  type MasterPartMode,
  type MasterPartRecord,
  type PartNumberType,
} from '../types';

interface MasterPartCompatibilityCardProps {
  form: AddProductFormState;
  error?: string;
  onModeChange: (mode: MasterPartMode) => void;
  onSelectMasterPart: (part: MasterPartRecord) => void;
  onSelectPartNumber: (partNumberId: string) => void;
  onUpdateNewMasterPart: (
    patch: Partial<AddProductFormState['new_master_part']>
  ) => void;
}

const NUMBER_TYPE_LABELS: Record<PartNumberType, string> = {
  oem: 'أصلي (OEM)',
  manufacturer: 'رقم المصنع',
  aftermarket: 'بديل تجاري',
  cross_reference: 'رقم متقاطع',
  internal: 'داخلي',
};

export const MasterPartCompatibilityCard = ({
  form,
  error,
  onModeChange,
  onSelectMasterPart,
  onSelectPartNumber,
  onUpdateNewMasterPart,
}: MasterPartCompatibilityCardProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // حقول إضافة رقم قطعة جديد داخل وضع "إنشاء قطعة جديدة"
  const [draftPartNo, setDraftPartNo] = useState('');
  const [draftPartNoType, setDraftPartNoType] = useState<PartNumberType>('oem');

  // حقول إضافة توافق جديد داخل وضع "إنشاء قطعة جديدة"
  const [brandId, setBrandId] = useState<number | ''>('');
  const [modelId, setModelId] = useState<number | ''>('');
  const [generationId, setGenerationId] = useState<number | ''>('');
  const [engineId, setEngineId] = useState<number | ''>('');
  const [yearFrom, setYearFrom] = useState<string>('2018');
  const [yearTo, setYearTo] = useState<string>('2023');
  const [fitmentNotes, setFitmentNotes] = useState('');
  const [fitmentError, setFitmentError] = useState('');

  const selectedMasterPart = useMemo( () =>
      EXISTING_MASTER_PARTS.find(
        (p) => p.id === form.selected_master_part_id
      ) || null,
    [form.selected_master_part_id]
  );
  
  
    const filteredMasterParts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qNormalized = normalizePartNumber(searchQuery);
    if (!q) return EXISTING_MASTER_PARTS;

    return EXISTING_MASTER_PARTS.filter((part) => {
      const matchName =
        part.name_ar.toLowerCase().includes(q) ||
        part.name_en.toLowerCase().includes(q) ||
        part.sku_prefix.toLowerCase().includes(q);
      const matchNumber = part.part_numbers.some(
        (pn) =>
          pn.part_number.toLowerCase().includes(q) ||
          (qNormalized && pn.normalized_number.includes(qNormalized))
      );
      return matchName || matchNumber;
    });
  }, [searchQuery]);

  // القوائم المتسلسلة للمركبات
  const selectedBrandObj = VEHICLE_HIERARCHY.find((b) => b.id === brandId);
  const selectedModelObj = selectedBrandObj?.models.find(
    (m) => m.id === modelId
  );
  const selectedGenObj = selectedModelObj?.generations.find(
    (g) => g.id === generationId
  );

  const handleAddPartNumber = () => {
    const cleaned = draftPartNo.trim();
    const normalized = normalizePartNumber(cleaned);
    if (!cleaned || !normalized) return;

    const alreadyExists = form.new_master_part.part_numbers.some(
      (item) => item.normalized_number === normalized
    );
    if (alreadyExists) return;

    onUpdateNewMasterPart({
      part_numbers: [
        ...form.new_master_part.part_numbers,
        {
          id: `new-pn-${Date.now()}`,
          part_number: cleaned,
          normalized_number: normalized,
          number_type: draftPartNoType,
        },
      ],
    });
    setDraftPartNo('');
  };

  const handleRemovePartNumber = (id: string) => {
    onUpdateNewMasterPart({
      part_numbers: form.new_master_part.part_numbers.filter(
        (item) => item.id !== id
      ),
    });
  };

  const handleAddCompatibility = () => {
    setFitmentError('');
    if (!selectedBrandObj || !selectedModelObj || !selectedGenObj) {
      setFitmentError('يرجى تحديد الماركة والموديل والجيل أولاً');
      return;
    }

    const fromNum = Number(yearFrom);
    const toNum = Number(yearTo);
    if (!fromNum || !toNum || toNum < fromNum) {
      setFitmentError('يجب أن تكون سنة النهاية أكبر من أو تساوي سنة البداية');
      return;
    }

    const engineObj = selectedGenObj.engines.find((e) => e.id === engineId);
    const newItem: CompatibilityItem = {
      id: `new-comp-${Date.now()}`,
      brand_id: selectedBrandObj.id,
      brand_name: selectedBrandObj.name_ar,
      model_id: selectedModelObj.id,
      model_name: selectedModelObj.name_ar,
      generation_id: selectedGenObj.id,
      generation_name: selectedGenObj.generation_name,
      engine_id: engineObj ? engineObj.id : null,
      engine_label: engineObj ? engineObj.engine_name : undefined,
      year_from: fromNum,
      year_to: toNum,
      fitment_notes: fitmentNotes.trim() || undefined,
    };

    onUpdateNewMasterPart({
      compatibilities: [...form.new_master_part.compatibilities, newItem],
    });
    setFitmentNotes('');
  };

  const handleRemoveCompatibility = (id: string) => {
    onUpdateNewMasterPart({
      compatibilities: form.new_master_part.compatibilities.filter(
        (c) => c.id !== id
      ),
    });
  };

  return (
    <section
      id="section-master-part"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 sm:p-6 space-y-4"
    >
      {/* العنوان ومفتاح التبديل */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3.5 border-b border-slate-100">
        <h2 className="text-[15.5px] font-black text-[#0F172A]">
          1. القطعة المرجعية والتوافق
        </h2>

        {/* Segmented Toggle */}
        <div className="inline-flex p-1 rounded-xl bg-slate-100/90 border border-slate-200/70 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onModeChange('existing')}
            className={`px-3.5 py-1.5 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
              form.master_part_mode === 'existing'
                ? 'bg-[#0F6D56] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            اختيار قطعة مرجعية مسجلة
          </button>
          <button
            type="button"
            onClick={() => onModeChange('new')}
            className={`px-3.5 py-1.5 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
              form.master_part_mode === 'new'
                ? 'bg-[#0F6D56] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            إنشاء قطعة جديدة
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-700 text-[12px] font-bold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* الوضع الأول: اختيار قطعة مرجعية مسجلة */}
      {form.master_part_mode === 'existing' ? (
        <div className="space-y-4">
          {/* حقل البحث والقطعة المختارة */}
          <div className="relative">
            <div
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#FAFCFB] border border-slate-200/90 hover:border-[#0F6D56]/50 focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/15 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-[#EBF7F2] border border-[#CBE7DB] flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-[#0F6D56]" />
                </div>

                {selectedMasterPart && !dropdownOpen ? (
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-black text-[#0F172A] truncate">
                      {selectedMasterPart.name_ar}
                    </p>
                    <p className="text-[11.5px] font-semibold text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                      <span dir="ltr" className="font-mono text-slate-600">
                        {selectedMasterPart.part_numbers[0]?.part_number}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span dir="ltr" className="font-mono">
                        {selectedMasterPart.sku_prefix}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span>{selectedMasterPart.category_name}</span>
                    </p>
                  </div>
                ) : (
                  <input
                    type="text"
                    value={searchQuery}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDropdownOpen(true);
                    }}
                    onChange={(e)  => {
                      setSearchQuery(e.target.value);
                      setDropdownOpen(true);
                    }}
                    placeholder="ابحث باسم القطعة المرجعية أو رقم OEM (مثال: 04465-02390)..."
                    className="w-full bg-transparent text-[13px] font-semibold text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                  />
                )}
              </div>

              <Search className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            {/* القائمة المنسدلة للبحث */}
            {dropdownOpen && (
              <div className="absolute left-0 right-0 mt-1.5 z-30 rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
                <div className="p-2.5 border-b border-slate-100 bg-slate-50/70">
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="اكتب اسم القطعة أو رقم المصنع OEM بدون شرطات..."
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-[12.5px] font-semibold text-slate-800 focus:outline-none focus:border-[#0F6D56]"
                  />
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                  {filteredMasterParts.length === 0 ? (
                    <div className="p-4 text-center text-[12.5px] text-slate-500 space-y-2">
                      <p>لا توجد قطعة مرجعية مطابقة لبحثك</p>
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          onModeChange('new');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EBF7F2] text-[#0F6D56] font-bold text-[12px] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إنشاء قطعة مرجعية جديدة</span>
                      </button>
                    </div>
                  ) : (
                    filteredMasterParts.map((part) => {
                      const isSelected = part.id === form.selected_master_part_id;
                      return (
                        <button
                          key={part.id}
                          type="button"
                          onClick={() => {
                            onSelectMasterPart(part);
                            setDropdownOpen(false);
                            setSearchQuery('');
                          }}
                          className={`w-full text-right px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#EBF7F2]/80'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <p className="text-[13px] font-bold text-[#0F172A]">
                              {part.name_ar}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {part.category_name} • OEM:{' '}
                              <span dir="ltr" className="font-mono font-bold">
                                {part.part_numbers[0]?.part_number}
                              </span>
                            </p>
                          </div>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-[#0F6D56] shrink-0" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* تفاصيل القطعة المختارة: اختيار رقم القطعة + شارات التوافق */}
          {selectedMasterPart && (
            <div className="space-y-3 pt-1">
              {/* اختيار رقم القطعة التابع للقطعة الأم (part_number_id) */}
              {selectedMasterPart.part_numbers.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12px] font-bold text-slate-600 ml-1">
                    رقم القطعة المربوط:
                  </span>
                  {selectedMasterPart.part_numbers.map((pn) => {
                    const active = form.selected_part_number_id === pn.id;
                    return (
                      <button
                        key={pn.id}
                        type="button"
                        onClick={() => onSelectPartNumber(pn.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-bold border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0F6D56] text-white border-[#0F6D56]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-[#0F6D56]/40'
                        }`}
                      >
                        <Hash className="w-3 h-3 opacity-80" />
                        <span dir="ltr" className="font-mono">
                          {pn.part_number}
                        </span>
                        <span className="opacity-80 text-[10.5px]">
                          ({NUMBER_TYPE_LABELS[pn.number_type]})
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* شارات التوافق مع السيارات */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-bold text-slate-700 ml-1">
                  التوافق:
                </span>
                {selectedMasterPart.is_universal ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EBF7F2] border border-[#CBE7DB] text-[#0D6B54] text-[11.5px] font-bold">
                    قطعة عامة متوافقة مع جميع المركبات
                  </span>
                ) : (
                  <>
                    {selectedMasterPart.compatibilities.map((comp) => (
                      <React.Fragment key={comp.id}>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF7F2] border border-[#CBE7DB] text-[#0D6B54] text-[11.5px] font-bold">
                          {comp.brand_name} {comp.model_name} ({comp.year_from} -{' '}
                          {comp.year_to})
                        </span>
                        {comp.engine_label && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F1F8F5] border border-[#D4E8DF] text-[#145C48] text-[11.5px] font-semibold">
                            {comp.engine_label}
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </>
                )}
              </div>

              {/* شريط التأكيد السفلي المطابق للتصميم */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#EBF7F2]/80 border border-[#D0EAE0] text-[#0D6B54] text-[11.5px] font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F6D56] shrink-0" />
                <span>توافق مؤكد 100% ومربوط ببيانات المركبات والمحركات</span>
              </div>
            </div>
          )}
        </div>
      ) :
       (
        /* الوضع الثاني: إنشاء قطعة مرجعية جديدة (master_parts + part_numbers + part_compatibilities) */
        <div className="space-y-5">
          {/* بيانات القطعة الأم */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-[12px] font-bold text-slate-600">
                التصنيف الرئيسي / الفرعي <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.new_master_part.category_id}
                onChange={(e) =>
                  onUpdateNewMasterPart({
                    category_id: e.target.value ? Number(e.target.value) : '',
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-[13px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#0F6D56] focus:ring-2 focus:ring-[#0F6D56]/15"
              >
                <option value="">اختر تصنيف القطعة...</option>
                {PART_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name_ar} ({cat.name_en})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2.5 px-3.5 py-2.5 w-full rounded-xl bg-[#F8FAFB] border border-slate-200/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.new_master_part.is_universal}
                  onChange={(e) =>
                    onUpdateNewMasterPart({ is_universal: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0F6D56] rounded"
                />
                <span className="text-[12.5px] font-bold text-slate-700">
                  قطعة عامة (تصلح لجميع السيارات بدون تحديد توافق)
                </span>
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="text-[12px] font-bold text-slate-600">
                اسم القطعة المرجعية بالعربية <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.new_master_part.name_ar}
                onChange={(e) =>
                  onUpdateNewMasterPart({ name_ar: e.target.value })
                }
                placeholder="مثال: فحمات فرامل أمامية"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-[13px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#0F6D56] focus:ring-2 focus:ring-[#0F6D56]/15"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[12px] font-bold text-slate-600">
                اسم القطعة المرجعية بالإنجليزية
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.new_master_part.name_en}
                onChange={(e) =>
                  onUpdateNewMasterPart({ name_en: e.target.value })
                }
                placeholder="e.g. Front Brake Pads"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-[13px] font-semibold text-[#0F172A] text-left focus:outline-none focus:border-[#0F6D56] focus:ring-2 focus:ring-[#0F6D56]/15"
              />
            </div>
          </div>

          {/* أرقام القطعة (part_numbers) */}
          <div className="rounded-xl bg-[#F8FAFB] border border-slate-200/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[12.5px] font-black text-[#0F172A]">
                أرقام القطعة المرجعية (OEM / البدائل)
              </h3>
              <span className="text-[11px] font-semibold text-slate-400">
                يُنظّف الرقم تلقائياً للبحث السريع
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                dir="ltr"
                value={draftPartNo}
                onChange={(e) => setDraftPartNo(e.target.value)}
                placeholder="04465-02390"
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-[12.5px] font-mono font-semibold text-left focus:outline-none focus:border-[#0F6D56]"
              />
              <select
                value={draftPartNoType}
                onChange={(e) =>
                  setDraftPartNoType(e.target.value as PartNumberType)
                }
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-bold text-slate-700 focus:outline-none focus:border-[#0F6D56]"
              >
                {Object.entries(NUMBER_TYPE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddPartNumber}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F6D56] hover:bg-[#0B5341] text-white text-[12px] font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة رقم</span>
              </button>
            </div>

            {form.new_master_part.part_numbers.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {form.new_master_part.part_numbers.map((pn) => (
                  <span
                    key={pn.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[12px] font-bold text-slate-700"
                  >
                    <span dir="ltr" className="font-mono text-[#0F6D56]">
                      {pn.part_number}
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      ({NUMBER_TYPE_LABELS[pn.number_type]})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemovePartNumber(pn.id)}
                      className="text-slate-400 hover:text-rose-500 cursor-pointer"
                      aria-label="حذف الرقم"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* ربط التوافقات مع المركبات (part_compatibilities) */}
          {!form.new_master_part.is_universal && (
            <div className="rounded-xl bg-[#F8FAFB] border border-slate-200/70 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Car className="w-4 h-4 text-[#0F6D56]" />
                <h3 className="text-[12.5px] font-black text-[#0F172A]">
                  تحديد المركبات المتوافقة
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <select
                  value={brandId}
                  onChange={(e) => {
                    setBrandId(e.target.value ? Number(e.target.value) : '');
                    setModelId('');
                    setGenerationId('');
                    setEngineId('');
                  }}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 focus:outline-none focus:border-[#0F6D56]"
                >
                  <option value="">ماركة السيارة...</option>
                  {VEHICLE_HIERARCHY.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name_ar}
                    </option>
                  ))}
                </select>

                <select
                  value={modelId}
                  disabled={!selectedBrandObj}
                  onChange={(e) => {
                    setModelId(e.target.value ? Number(e.target.value) : '');
                    setGenerationId('');
                    setEngineId('');
                  }}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 disabled:bg-slate-100 focus:outline-none focus:border-[#0F6D56]"
                >
                  <option value="">الموديل...</option>
                  {selectedBrandObj?.models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name_ar}
                    </option>
                  ))}
                </select>

                <select
                  value={generationId}
                  disabled={!selectedModelObj}
                  onChange={(e) => {
                    const gId = e.target.value ? Number(e.target.value) : '';
                    setGenerationId(gId);
                    setEngineId('');
                    const gen = selectedModelObj?.generations.find(
                      (g) => g.id === gId
                    );
                    if (gen) {
                      setYearFrom(String(gen.year_from));
                      setYearTo(String(gen.year_to));
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 disabled:bg-slate-100 focus:outline-none focus:border-[#0F6D56]"
                >
                  <option value="">الجيل...</option>
                  {selectedModelObj?.generations.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.generation_name}
                    </option>
                  ))}
                </select>

                <select
                  value={engineId}
                  disabled={!selectedGenObj}
                  onChange={(e) =>
                    setEngineId(e.target.value ? Number(e.target.value) : '')
                  }
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 disabled:bg-slate-100 focus:outline-none focus:border-[#0F6D56]"
                >
                  <option value="">كل المحركات (اختياري)</option>
                  {selectedGenObj?.engines.map((eng) => (
                    <option key={eng.id} value={eng.id}>
                      {eng.engine_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="number"
                  value={yearFrom}
                  onChange={(e) => setYearFrom(e.target.value)}
                  placeholder="من سنة"
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-bold text-slate-800 focus:outline-none focus:border-[#0F6D56]"
                />
                <input
                  type="number"
                  value={yearTo}
                  onChange={(e) => setYearTo(e.target.value)}
                  placeholder="إلى سنة"
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-bold text-slate-800 focus:outline-none focus:border-[#0F6D56]"
                />
                <input
                  type="text"
                  value={fitmentNotes}
                  onChange={(e) => setFitmentNotes(e.target.value)}
                  placeholder="ملاحظة تركيب (اختياري، مثل: الجهة الأمامية فقط)"
                  className="sm:col-span-5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 focus:outline-none focus:border-[#0F6D56]"
                />
                <button
                  type="button"
                  onClick={handleAddCompatibility}
                  className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#EBF7F2] hover:bg-[#D8EFE5] border border-[#BDE2D4] text-[#0D6B54] text-[12px] font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة توافق</span>
                </button>
              </div>

              {fitmentError && (
                <p className="text-[11.5px] font-bold text-rose-600">
                  {fitmentError}
                </p>
              )}

              {form.new_master_part.compatibilities.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {form.new_master_part.compatibilities.map((c) => (
                    <span
                      key={c.id}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#EBF7F2] border border-[#CBE7DB] text-[#0D6B54] text-[11.5px] font-bold"
                    >
                      <span>
                        {c.brand_name} {c.model_name} ({c.year_from} -{' '}
                        {c.year_to})
                        {c.engine_label ? ` • ${c.engine_label}` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCompatibility(c.id)}
                        className="text-[#0D6B54]/70 hover:text-rose-600 cursor-pointer"
                        aria-label="حذف التوافق"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};