'use client';

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { PART_NUMBER_TYPE_OPTIONS } from '../constants';
import { CompatibilityRowBuilder } from './CompatibilityRowBuilder';
import type {
  AddProductReferenceData,
  CompatibilityDraftRow,
  NewMasterPartDraft,
  PartNumberType,
} from '../types';

interface NewMasterPartFieldsProps {
  draft: NewMasterPartDraft;
  referenceData: AddProductReferenceData;
  onUpdate: <K extends keyof NewMasterPartDraft>(
    field: K,
    value: NewMasterPartDraft[K]
  ) => void;
  onAddCompatibility: (row: CompatibilityDraftRow) => void;
  onRemoveCompatibility: (rowId: string) => void;
  onAddSpec: () => void;
  onUpdateSpec: (id: string, field: 'key' | 'value', value: string) => void;
  onRemoveSpec: (id: string) => void;
}

export const NewMasterPartFields = ({
  draft,
  referenceData,
  onUpdate,
  onAddCompatibility,
  onRemoveCompatibility,
  onAddSpec,
  onUpdateSpec,
  onRemoveSpec,
}: NewMasterPartFieldsProps) => {
  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56]">
          <label className="text-[12px] font-bold text-slate-500 shrink-0">
            التصنيف <span className="text-rose-500">*</span>
          </label>
          <select
            value={draft.category_id}
            onChange={(e) =>
              onUpdate(
                'category_id',
                e.target.value ? Number(e.target.value) : ''
              )
            }
            className="flex-1 bg-transparent text-[13px] font-bold text-[#0F172A] focus:outline-none cursor-pointer"
          >
            <option value="">اختر تصنيف القطعة...</option>
            {referenceData.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name_ar}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56]">
          <label className="text-[12px] font-bold text-slate-500 shrink-0">
            الاسم المرجعي (عربي) <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={draft.name_ar}
            onChange={(e) => onUpdate('name_ar', e.target.value)}
            placeholder="مثال: فحمات فرامل أمامية"
            className="flex-1 bg-transparent text-[13px] font-bold text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56]">
          <label className="text-[12px] font-bold text-slate-500 shrink-0">
            الاسم المرجعي (إنجليزي)
          </label>
          <input
            type="text"
            dir="ltr"
            value={draft.name_en}
            onChange={(e) => onUpdate('name_en', e.target.value)}
            placeholder="Front Brake Pads"
            className="flex-1 bg-transparent text-[13px] font-semibold text-[#0F172A] placeholder:text-slate-400 text-left focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-7 flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56]">
            <label className="text-[11.5px] font-bold text-slate-500 shrink-0">
              رقم القطعة
            </label>
            <input
              type="text"
              dir="ltr"
              value={draft.part_number}
              onChange={(e) => onUpdate('part_number', e.target.value)}
              placeholder="04465-02390"
              className="flex-1 min-w-0 bg-transparent font-mono text-[12.5px] font-bold text-[#0F172A] text-left focus:outline-none"
            />
          </div>

          <div className="col-span-5 flex items-center px-2.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56]">
            <select
              value={draft.number_type}
              onChange={(e) =>
                onUpdate('number_type', e.target.value as PartNumberType)
              }
              className="w-full bg-transparent text-[12px] font-bold text-[#0F172A] focus:outline-none cursor-pointer"
            >
              {PART_NUMBER_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* الوصف الهندسي للقطعة */}
      <div className="space-y-1">
        <label className="text-[12px] font-bold text-slate-500">
          الوصف الهندسي للقطعة المرجعية (اختياري)
        </label>
        <textarea
          rows={2}
          value={draft.description}
          onChange={(e) => onUpdate('description', e.target.value)}
          placeholder="ملاحظات هندسية عامة عن القطعة ومكان تركيبها..."
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-medium text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0F6D56] resize-none"
        />
      </div>

      {/* قطعة عامة */}
      <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={draft.is_universal}
          onChange={(e) => onUpdate('is_universal', e.target.checked)}
          className="w-4 h-4 rounded accent-[#0F6D56]"
        />
        <span className="text-[12.5px] font-bold text-slate-700">
          قطعة عامة متوافقة مع جميع السيارات (مثل الزيوت والمنظفات)
        </span>
      </label>

      {!draft.is_universal && (
        <CompatibilityRowBuilder
          compatibilities={draft.compatibilities}
          referenceData={referenceData}
          onAdd={onAddCompatibility}
          onRemove={onRemoveCompatibility}
        />
      )}

      {/* المواصفات الفنية (technical_specs) */}
      <div className="rounded-xl bg-[#FAFCFB] border border-slate-200/80 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-black text-slate-700">
            المواصفات الفنية (اختياري)
          </span>
          <button
            type="button"
            onClick={onAddSpec}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF7F2] text-[#0F6D56] text-[11.5px] font-bold hover:bg-[#DCF1E8] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة خاصية</span>
          </button>
        </div>

        {draft.technical_specs.map((row) => (
          <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
            <input
              type="text"
              value={row.key}
              onChange={(e) => onUpdateSpec(row.id, 'key', e.target.value)}
              placeholder="الخاصية (مثل: السُمك)"
              className="col-span-5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[12px] font-semibold focus:outline-none focus:border-[#0F6D56]"
            />
            <input
              type="text"
              value={row.value}
              onChange={(e) => onUpdateSpec(row.id, 'value', e.target.value)}
              placeholder="القيمة (مثل: 16.5 مم)"
              className="col-span-6 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[12px] font-semibold focus:outline-none focus:border-[#0F6D56]"
            />
            <button
              type="button"
              onClick={() => onRemoveSpec(row.id)}
              className="col-span-1 flex justify-center text-rose-500 hover:text-rose-700 cursor-pointer"
              aria-label="حذف الخاصية"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};