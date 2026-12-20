'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Search,
  X,
  CheckSquare,
  Square,
  Wrench,
} from 'lucide-react';
import { WORKSHOP_SPECIALTIES } from '../../types/workshop';

interface SpecialtyMultiSelectProps {
  selectedIds: string[];
  onToggle: (id: string) => void;
  onSetAll: (ids: string[]) => void;
  error?: string;
}

export function SpecialtyMultiSelect({
  selectedIds,
  onToggle,
  onSetAll,
  error,
}: SpecialtyMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filteredSpecialties = WORKSHOP_SPECIALTIES.filter(
    (item) =>
      item.title.includes(searchQuery.trim()) ||
      item.desc.includes(searchQuery.trim())
  );

  const allSelected = selectedIds.length === WORKSHOP_SPECIALTIES.length;

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center justify-between mb-2">
        <label className="text-[12px] font-extrabold text-[#0F172A]">
          التخصصات الفنية للورشة (يمكنك اختيار أكثر من تخصص){' '}
          <span className="text-red-500">*</span>
        </label>
        {selectedIds.length > 0 && (
          <span className="text-[11px] font-black text-[#0057FF] bg-blue-50 px-2.5 py-0.5 rounded-full">
            تم اختيار {selectedIds.length} تخصصات
          </span>
        )}
      </div>

      {/* زر فتح القائمة المنسدلة */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        className={`min-h-[54px] w-full px-3.5 py-2.5 rounded-xl border bg-[#F8FAFC] hover:bg-white transition-all flex items-center justify-between gap-2 cursor-pointer ${
          isOpen
            ? 'bg-white border-[#0057FF] ring-4 ring-[#0057FF]/10'
            : error
            ? 'border-red-400'
            : 'border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5 flex-1">
          {selectedIds.length === 0 ? (
            <span className="flex items-center gap-2 text-[14px] font-bold text-slate-400 px-1">
              <Wrench className="w-4 h-4 text-slate-400" />
              اختر تخصصاً أو أكثر من القائمة المنسدلة...
            </span>
          ) : (
            selectedIds.map((id) => {
              const spec = WORKSHOP_SPECIALTIES.find((s) => s.id === id);
              if (!spec) return null;
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1.5 bg-[#0057FF] text-white text-[12px] font-extrabold px-2.5 py-1 rounded-lg shadow-2xs"
                >
                  <span>{spec.title}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggle(id);
                    }}
                    aria-label={`إزالة ${spec.title}`}
                    className="hover:bg-white/20 rounded-full p-0.5 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              );
            })
          )}
        </div>

        <ChevronDown
          className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#0057FF]' : ''
          }`}
        />
      </div>

      {/* القائمة المنسدلة مع خانات الاختيار (Checkboxes) */}
      {isOpen && (
        <div className="absolute z-40 mt-2 w-full bg-white rounded-2xl border border-slate-200 shadow-2xl shadow-slate-900/15 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
          {/* شريط البحث وتحديد الكل */}
          <div className="p-3 bg-slate-50 border-b border-slate-200/80 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="text"
                placeholder="ابحث عن تخصص (ميكانيكا، كهرباء، سمكرة...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pr-9 pl-3 rounded-lg border border-slate-200 bg-white text-[12px] font-bold text-[#0F172A] outline-none focus:border-[#0057FF]"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                onSetAll(
                  allSelected ? [] : WORKSHOP_SPECIALTIES.map((s) => s.id)
                )
              }
              className="h-9 px-3 rounded-lg bg-white border border-slate-200 hover:border-[#0057FF] text-[11px] font-extrabold text-[#0057FF] shrink-0 transition-colors cursor-pointer"
            >
              {allSelected ? 'إلغاء تحديد الكل' : 'تحديد جميع التخصصات'}
            </button>
          </div>

          {/* قائمة الخيارات */}
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
            {filteredSpecialties.length === 0 ? (
              <div className="p-5 text-center text-[13px] font-bold text-slate-400">
                لا يوجد تخصص مطابق لعبارة البحث
              </div>
            ) : (
              filteredSpecialties.map((item) => {
                const checked = selectedIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    onClick={() => onToggle(item.id)}
                    className={`flex items-start gap-3 p-3.5 cursor-pointer transition-colors ${
                      checked ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="mt-0.5 text-[#0057FF] shrink-0">
                      {checked ? (
                        <CheckSquare className="w-5 h-5 fill-[#0057FF] text-white" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-300" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span
                        className={`block text-[13px] font-black ${
                          checked ? 'text-[#0057FF]' : 'text-[#0F172A]'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="block text-[11px] font-bold text-slate-500 mt-0.5">
                        {item.desc}
                      </span>
                    </div>
                  </label>
                );
              })
            )}
          </div>

          {/* تذييل القائمة */}
          <div className="p-2.5 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 px-2">
              {selectedIds.length > 0
                ? `المحدد: ${selectedIds.length} من ${WORKSHOP_SPECIALTIES.length}`
                : 'لم يتم اختيار أي تخصص بعد'}
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="h-8 px-4 rounded-lg bg-[#0057FF] hover:bg-blue-700 text-white text-[12px] font-black transition-colors cursor-pointer"
            >
              تأكيد الاختيار
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}