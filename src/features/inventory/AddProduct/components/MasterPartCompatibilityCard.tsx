'use client';

import React from 'react';
import { ExistingMasterPartPicker } from './ExistingMasterPartPicker';
import { NewMasterPartFields } from './NewMasterPartFields';
import type {
  AddProductFormState,
  AddProductReferenceData,
  CompatibilityDraftRow,
  MasterPartMode,
  NewMasterPartDraft,
} from '../types';

interface MasterPartCompatibilityCardProps {
  form: AddProductFormState;
  referenceData: AddProductReferenceData;
  error?: string;
  onModeChange: (mode: MasterPartMode) => void;
  onSelectMasterPart: (id: number | '') => void;
  onSelectPartNumber: (id: number | '') => void;
  onUpdateNewMasterPart: <K extends keyof NewMasterPartDraft>(
    field: K,
    value: NewMasterPartDraft[K]
  ) => void;
  onAddCompatibility: (row: CompatibilityDraftRow) => void;
  onRemoveCompatibility: (rowId: string) => void;
  onAddSpec: () => void;
  onUpdateSpec: (id: string, field: 'key' | 'value', value: string) => void;
  onRemoveSpec: (id: string) => void;
}

export const MasterPartCompatibilityCard = ({
  form,
  referenceData,
  error,
  onModeChange,
  onSelectMasterPart,
  onSelectPartNumber,
  onUpdateNewMasterPart,
  onAddCompatibility,
  onRemoveCompatibility,
  onAddSpec,
  onUpdateSpec,
  onRemoveSpec,
}: MasterPartCompatibilityCardProps) => {
  return (
    <section
      id="section-master-part"
      className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <h2 className="text-[15.5px] font-black text-[#0F172A]">
          1. القطعة المرجعية وتوافق المركبات
        </h2>

        <div className="inline-flex p-1 rounded-xl bg-slate-100/90 border border-slate-200/70">
          <button
            type="button"
            onClick={() => onModeChange('existing')}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
              form.master_part_mode === 'existing'
                ? 'bg-white text-[#0F6D56] shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            اختيار قطعة مسجلة
          </button>
          <button
            type="button"
            onClick={() => onModeChange('new')}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all cursor-pointer ${
              form.master_part_mode === 'new'
                ? 'bg-white text-[#0F6D56] shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            + إنشاء قطعة جديدة
          </button>
        </div>
      </div>

      {form.master_part_mode === 'existing' ? (
        <ExistingMasterPartPicker
          masterParts={referenceData.masterParts}
          selectedMasterPartId={form.selected_master_part_id}
          selectedPartNumberId={form.selected_part_number_id}
          onSelectMasterPart={onSelectMasterPart}
          onSelectPartNumber={onSelectPartNumber}
        />
      ) : (
        <NewMasterPartFields
          draft={form.new_master_part}
          referenceData={referenceData}
          onUpdate={onUpdateNewMasterPart}
          onAddCompatibility={onAddCompatibility}
          onRemoveCompatibility={onRemoveCompatibility}
          onAddSpec={onAddSpec}
          onUpdateSpec={onUpdateSpec}
          onRemoveSpec={onRemoveSpec}
        />
      )}

      {error && (
        <p className="text-[12px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
          {error}
        </p>
      )}
    </section>
  );
};