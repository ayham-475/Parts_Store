'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Ruler, CheckCircle2, AlertTriangle, XCircle, Plus, SlidersHorizontal } from 'lucide-react';
import { ProductDimensions, UserSavedRoom } from '../types';
import { checkRoomFitment } from '../services/productDetails.service';

interface FitmentCheckerBannerProps {
  dimensionsCm: ProductDimensions;
  rooms: UserSavedRoom[];
  selectedRoomId: string;
  onSelectRoom: (roomId: string) => void;
}

export function FitmentCheckerBanner({
  dimensionsCm,
  rooms,
  selectedRoomId,
  onSelectRoom,
}: FitmentCheckerBannerProps) {
  const [useCustomInput, setUseCustomInput] = useState(false);
  const [customWidth, setCustomWidth] = useState<string>('500');
  const [customLength, setCustomLength] = useState<string>('420');

  const activeRoom = useMemo(() => {
    if (useCustomInput) {
      return {
        id: 'custom',
        nickname: 'المقاس المدخل يدوياً',
        roomType: 'custom',
        widthCm: Math.max(50, Number(customWidth) || 0),
        lengthCm: Math.max(50, Number(customLength) || 0),
        heightCm: 300,
        style: 'مخصص',
      } as UserSavedRoom;
    }
    return rooms.find((r) => r.id === selectedRoomId) || null;
  }, [useCustomInput, customWidth, customLength, rooms, selectedRoomId]);

  const fitment = useMemo(
    () => checkRoomFitment(dimensionsCm, activeRoom),
    [dimensionsCm, activeRoom]
  );

  const badgeStyles = {
    exact: {
      wrap: 'bg-emerald-50 border-emerald-200 text-emerald-950',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />,
      pill: 'bg-emerald-600 text-white',
      pillLabel: 'مقاس مثالي ✓',
    },
    tight: {
      wrap: 'bg-amber-50 border-amber-200 text-amber-950',
      icon: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />,
      pill: 'bg-amber-500 text-white',
      pillLabel: 'توافق ضيق',
    },
    too_large: {
      wrap: 'bg-rose-50 border-rose-200 text-rose-950',
      icon: <XCircle className="w-5 h-5 text-rose-600 shrink-0" />,
      pill: 'bg-rose-600 text-white',
      pillLabel: 'تجاوز الأبعاد',
    },
    unknown: {
      wrap: 'bg-white border-[#E5DDD0] text-[#141B29]',
      icon: <Ruler className="w-5 h-5 text-[#C8922D] shrink-0" />,
      pill: 'bg-[#141B29] text-[#FDE68A]',
      pillLabel: 'فحص المساحة',
    },
  }[fitment.status];

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 transition-colors shadow-xs ${badgeStyles.wrap}`}
      dir="rtl"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          {badgeStyles.icon}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full ${badgeStyles.pill}`}>
                {badgeStyles.pillLabel}
              </span>
              <h3 className="text-sm sm:text-base font-black">{fitment.headline}</h3>
            </div>
            <p className="text-xs sm:text-sm opacity-90 leading-relaxed">
              {fitment.explanation}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!useCustomInput ? (
            <select
              value={selectedRoomId}
              onChange={(e) => onSelectRoom(e.target.value)}
              aria-label="اختر غرفتك"
              className="bg-white border border-[#D4C8B4] rounded-xl px-3 py-2 text-xs font-bold text-[#141B29] focus:outline-none focus:border-[#C8922D]"
            >
              <option value="">اختر من غرفك المحفوظة...</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nickname} ({r.widthCm}×{r.lengthCm} سم)
                </option>
              ))}
            </select>
          ) : (
            <div className="flex items-center gap-1.5 bg-white border border-[#D4C8B4] rounded-xl px-2.5 py-1.5 text-xs">
              <input
                type="number"
                min={100}
                max={2000}
                value={customWidth}
                onChange={(e) => setCustomWidth(e.target.value)}
                placeholder="العرض سم"
                className="w-16 text-center font-bold text-[#141B29] focus:outline-none"
              />
              <span className="text-slate-400">×</span>
              <input
                type="number"
                min={100}
                max={2000}
                value={customLength}
                onChange={(e) => setCustomLength(e.target.value)}
                placeholder="الطول سم"
                className="w-16 text-center font-bold text-[#141B29] focus:outline-none"
              />
              <span className="text-[11px] text-slate-500">سم</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setUseCustomInput((v) => !v)}
            className="inline-flex items-center gap-1 bg-white border border-[#D4C8B4] hover:border-[#C8922D] text-[#141B29] px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{useCustomInput ? 'غرفي المحفوظة' : 'أدخل مقاساً يدوياً'}</span>
          </button>

          <Link
            href="/garage"
            className="inline-flex items-center gap-1 bg-[#141B29] text-white px-3 py-2 rounded-xl text-xs font-bold hover:bg-[#1E293B] transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>غرفي</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
