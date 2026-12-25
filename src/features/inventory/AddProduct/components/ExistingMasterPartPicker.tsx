'use client';

import React, { useMemo, useState } from 'react';
import { Car, CheckCircle2, Search } from 'lucide-react';
import { normalizePartNumber } from '../utils/partUtils';
import type { MasterPartOption } from '../types';

interface ExistingMasterPartPickerProps {
  masterParts: MasterPartOption[];
  selectedMasterPartId: number | '';
  selectedPartNumberId: number | '';
  onSelectMasterPart: (id: number | '') => void;
  onSelectPartNumber: (id: number | '') => void;
}

export const ExistingMasterPartPicker = ({
  masterParts,
  selectedMasterPartId,
  selectedPartNumberId,
  onSelectMasterPart,
  onSelectPartNumber,
}: ExistingMasterPartPickerProps) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = useMemo(() => {
    const rawQ = searchTerm.trim().toLowerCase();
    if (!rawQ) return masterParts;
    const normalizedQ = normalizePartNumber(rawQ);

    return masterParts.filter((item) => {
      const textMatch =
        `${item.name_ar} ${item.name_en} ${item.category_name_ar}`
          .toLowerCase()
          .includes(rawQ);

      const numberMatch = item.part_numbers.some(
        (p) =>
          p.part_number.toLowerCase().includes(rawQ) ||
          (normalizedQ.length > 0 && p.normalized_number.includes(normalizedQ))
      );

      return textMatch || numberMatch;
    });
  }, [masterParts, searchTerm]);

  const selectedPart = useMemo(
    () => masterParts.find((m) => m.id === selectedMasterPartId) || null,
    [masterParts, selectedMasterPartId]
  );

  return (
    <div className="space-y-3.5">
      <div className="relative flex items-center px-3.5 py-2.5 rounded-xl border border-slate-200/90 bg-white focus-within:border-[#0F6D56] focus-within:ring-2 focus-within:ring-[#0F6D56]/12">
        <Search className="w-4 h-4 text-slate-400 ml-2.5 shrink-0" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="ابحث باسم القطعة أو رقم OEM مثل: 04465-02390 أو 0446502390..."
          className="flex-1 bg-transparent text-[13px] font-semibold text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-0.5">
        {filtered.map((item) => {
          const isSelected = item.id === selectedMasterPartId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectMasterPart(item.id)}
              className={`text-right p-3 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#EBF7F2] border-[#0F6D56] shadow-[0_2px_8px_rgba(15,109,86,0.1)]'
                  : 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13px] font-black text-[#0F172A]">
                    {item.name_ar}
                  </p>
                  <p className="text-[11px] font-bold text-slate-500">
                    {item.category_name_ar} • {item.name_en}
                  </p>
                </div>
                {isSelected && (
                  <CheckCircle2 className="w-4 h-4 text-[#0F6D56] shrink-0" />
                )}
              </div>
              {item.part_numbers[0] && (
                <p className="mt-1.5 text-[11px] font-mono font-bold text-[#0D6B54]">
                  OEM: {item.part_numbers[0].part_number}
                </p>
              )}
            </button>
          );
        })}

        {filtered.length === 0 && (
          <div className="md:col-span-2 py-5 text-center rounded-xl bg-slate-50 border border-slate-100 text-[12px] font-bold text-slate-500">
            لا توجد قطعة مطابقة للبحث — يمكنك التبديل إلى «+ إنشاء قطعة جديدة» بالأعلى.
          </div>
        )}
      </div>

      {selectedPart && (
        <div className="rounded-xl bg-[#F8FAFB] border border-slate-200/80 p-3.5 space-y-3">
          {selectedPart.part_numbers.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11.5px] font-bold text-slate-500">
                اختر رقم القطعة المرتبط بهذا المنتج التجاري:
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedPart.part_numbers.map((num) => {
                  const active = selectedPartNumberId === num.id;
                  return (
                    <button
                      key={num.id}
                      type="button"
                      onClick={() => onSelectPartNumber(num.id)}
                      className={`px-3 py-1 rounded-lg font-mono text-[12px] font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0F6D56] text-white border-[#0F6D56]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {num.part_number} ({num.number_type.toUpperCase()})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {selectedPart.compatible_summary.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70">
              <Car className="w-3.5 h-3.5 text-[#0F6D56] ml-1 shrink-0" />
              {selectedPart.compatible_summary.map((label) => (
                <span
                  key={label}
                  className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-700"
                >
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};