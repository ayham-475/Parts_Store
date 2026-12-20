'use client';

import React, { useState } from 'react';
import {
  Car,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { MOCK_USER_GARAGE } from '../data/mockProductDetails';

interface FitmentCheckerBannerProps {
  selectedCarId: string;
  onSelectCar: (carId: string) => void;
}

export const FitmentCheckerBanner = ({
  selectedCarId,
  onSelectCar,
}: FitmentCheckerBannerProps) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const currentCar =
    MOCK_USER_GARAGE.find((c) => c.id === selectedCarId) ?? MOCK_USER_GARAGE[0];

  return (
    <div
      className={`rounded-2xl border-2 p-3.5 sm:p-4 transition-all relative ${
        currentCar.isCompatible
          ? 'bg-emerald-50/85 border-emerald-400/70'
          : 'bg-rose-50/85 border-rose-400/70'
      }`}
      dir="rtl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              currentCar.isCompatible
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                : 'bg-rose-600 text-white shadow-sm shadow-rose-600/25'
            }`}
          >
            {currentCar.isCompatible ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <AlertTriangle className="w-5 h-5" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[13px] sm:text-[14px] font-black ${
                  currentCar.isCompatible ? 'text-emerald-950' : 'text-rose-950'
                }`}
              >
                {currentCar.isCompatible
                  ? `متوافقة 100% مع ${currentCar.label}`
                  : `غير متوافقة مع ${currentCar.label}`}
              </span>
              {currentCar.isCompatible && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600/15 text-emerald-800 text-[10px] font-black">
                  <ShieldCheck className="w-3 h-3" />
                  ضمان التوافق
                </span>
              )}
            </div>
            <p
              className={`text-[11.5px] font-bold mt-0.5 ${
                currentCar.isCompatible ? 'text-emerald-800' : 'text-rose-800'
              }`}
            >
              {currentCar.fitmentNote}
            </p>
          </div>
        </div>

        {/* زر تبديل السيارة من المرآب */}
        <div className="relative shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={() => setDropdownOpen((p) => !p)}
            className="h-9 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-[#0F172A] text-[12px] font-black flex items-center gap-2 shadow-2xs transition-colors cursor-pointer"
          >
            <Car className="w-4 h-4 text-[#0057FF]" />
            <span>تغيير المركبة</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-1.5 z-30 animate-in fade-in zoom-in-95 duration-150">
              <p className="px-3 py-1.5 text-[10.5px] font-extrabold text-slate-400">
                اختر مركبة من مرآبك للتحقق:
              </p>
              {MOCK_USER_GARAGE.map((car) => (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => {
                    onSelectCar(car.id);
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-right px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                    car.id === selectedCarId
                      ? 'bg-blue-50 text-[#0057FF] font-black'
                      : 'hover:bg-slate-50 text-slate-700 font-bold'
                  }`}
                >
                  <div>
                    <span className="block">{car.label}</span>
                    <span className="text-[10.5px] text-slate-400">
                      {car.engine}
                    </span>
                  </div>
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      car.isCompatible ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};