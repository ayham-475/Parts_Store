'use client';

import React, { useMemo, useState } from 'react';
import { Car, Plus, Trash2 } from 'lucide-react';
import type {
  AddProductReferenceData,
  CompatibilityDraftRow,
} from '../types';

interface CompatibilityRowBuilderProps {
  compatibilities: CompatibilityDraftRow[];
  referenceData: AddProductReferenceData;
  onAdd: (row: CompatibilityDraftRow) => void;
  onRemove: (rowId: string) => void;
}

export const CompatibilityRowBuilder = ({
  compatibilities,
  referenceData,
  onAdd,
  onRemove,
}: CompatibilityRowBuilderProps) => {
  const [brandId, setBrandId] = useState<number | ''>('');
  const [modelId, setModelId] = useState<number | ''>('');
  const [generationId, setGenerationId] = useState<number | ''>('');
  const [engineId, setEngineId] = useState<number | ''>('');
  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');
  const [fitmentNotes, setFitmentNotes] = useState('');

  const models = useMemo(
    () => referenceData.vehicleModels.filter((m) => m.brand_id === brandId),
    [referenceData.vehicleModels, brandId]
  );

  const generations = useMemo(
    () =>
      referenceData.vehicleGenerations.filter((g) => g.model_id === modelId),
    [referenceData.vehicleGenerations, modelId]
  );

  const engines = useMemo(
    () =>
      referenceData.vehicleEngines.filter(
        (e) => e.generation_id === generationId
      ),
    [referenceData.vehicleEngines, generationId]
  );

  const handleGenerationSelect = (nextGenId: number | '') => {
    setGenerationId(nextGenId);
    setEngineId('');
    const gen = referenceData.vehicleGenerations.find(
      (g) => g.id === nextGenId
    );
    if (gen) {
      setYearFrom(String(gen.year_from));
      setYearTo(String(gen.year_to));
    } else {
      setYearFrom('');
      setYearTo('');
    }
  };

  const handleAddRow = () => {
    if (!generationId) return;
    const brand = referenceData.vehicleBrands.find((b) => b.id === brandId);
    const model = referenceData.vehicleModels.find((m) => m.id === modelId);
    const gen = referenceData.vehicleGenerations.find(
      (g) => g.id === generationId
    );
    const eng = referenceData.vehicleEngines.find((e) => e.id === engineId);

    const from = Number(yearFrom) || gen?.year_from || 2020;
    const to = Number(yearTo) || gen?.year_to || from;

    const label = `${brand?.name_ar || ''} ${model?.name_ar || ''} ${
      gen?.generation_code || ''
    } (${from}-${to})${eng ? ` - ${eng.engine_name}` : ''}${
      fitmentNotes.trim() ? ` [${fitmentNotes.trim()}]` : ''
    }`.trim();

    onAdd({
      id: `compat-${Date.now()}`,
      generation_id: generationId,
      engine_id: engineId ? Number(engineId) : null,
      year_from: from,
      year_to: to,
      label,
      fitment_notes: fitmentNotes.trim(),
    });

    setGenerationId('');
    setEngineId('');
    setYearFrom('');
    setYearTo('');
    setFitmentNotes('');
  };

  return (
    <div className="rounded-xl bg-[#F8FAFB] border border-slate-200/80 p-3.5 space-y-3">
      <div className="flex items-center gap-2 text-[12.5px] font-black text-[#0F172A]">
        <Car className="w-4 h-4 text-[#0F6D56]" />
        <span>إضافة السيارات المتوافقة (Fitment)</span>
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
          className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-bold text-slate-700 focus:outline-none focus:border-[#0F6D56]"
        >
          <option value="">ماركة السيارة...</option>
          {referenceData.vehicleBrands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name_ar}
            </option>
          ))}
        </select>

        <select
          value={modelId}
          disabled={!brandId}
          onChange={(e) => {
            setModelId(e.target.value ? Number(e.target.value) : '');
            setGenerationId('');
            setEngineId('');
          }}
          className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-bold text-slate-700 disabled:opacity-50 focus:outline-none focus:border-[#0F6D56]"
        >
          <option value="">الموديل...</option>
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name_ar}
            </option>
          ))}
        </select>

        <select
          value={generationId}
          disabled={!modelId}
          onChange={(e) =>
            handleGenerationSelect(
              e.target.value ? Number(e.target.value) : ''
            )
          }
          className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-bold text-slate-700 disabled:opacity-50 focus:outline-none focus:border-[#0F6D56]"
        >
          <option value="">الجيل...</option>
          {generations.map((g) => (
            <option key={g.id} value={g.id}>
              {g.generation_code} ({g.year_from}-{g.year_to})
            </option>
          ))}
        </select>

        <select
          value={engineId}
          disabled={!generationId}
          onChange={(e) =>
            setEngineId(e.target.value ? Number(e.target.value) : '')
          }
          className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-bold text-slate-700 disabled:opacity-50 focus:outline-none focus:border-[#0F6D56]"
        >
          <option value="">كل المحركات</option>
          {engines.map((eng) => (
            <option key={eng.id} value={eng.id}>
              {eng.engine_name}
            </option>
          ))}
        </select>
      </div>

      {/* نطاق السنوات وملاحظات التركيب + زر الإضافة */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
        <input
          type="number"
          value={yearFrom}
          onChange={(e) => setYearFrom(e.target.value)}
          placeholder="من سنة"
          className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-bold text-slate-700 focus:outline-none focus:border-[#0F6D56]"
        />
        <input
          type="number"
          value={yearTo}
          onChange={(e) => setYearTo(e.target.value)}
          placeholder="إلى سنة"
          className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-bold text-slate-700 focus:outline-none focus:border-[#0F6D56]"
        />
        <input
          type="text"
          value={fitmentNotes}
          onChange={(e) => setFitmentNotes(e.target.value)}
          placeholder="ملاحظات التركيب (اختياري، مثل: للمحور الأمامي فقط)"
          className="sm:col-span-5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[#0F6D56]"
        />
        <button
          type="button"
          disabled={!generationId}
          onClick={handleAddRow}
          className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F6D56] hover:bg-[#0B5644] disabled:opacity-40 text-white text-[12px] font-bold transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة توافق</span>
        </button>
      </div>

      {compatibilities.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {compatibilities.map((row) => (
            <span
              key={row.id}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#EBF7F2] border border-[#CBE7DB] text-[#0D6B54] text-[11.5px] font-bold"
            >
              <span>{row.label}</span>
              <button
                type="button"
                onClick={() => onRemove(row.id)}
                className="text-rose-500 hover:text-rose-700 cursor-pointer"
                aria-label="حذف التوافق"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};