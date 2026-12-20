'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Calendar,
  CarFront,
  Check,
  Copy,
  Cog,
  Edit3,
  FilePlus2,
  Gauge,
  Search,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import { SavedCustomerVehicle } from '../garage.types';

interface SavedVehicleCardProps {
  vehicle: SavedCustomerVehicle;
  onSetDefault: (vehicleId: string) => void;
  onEdit: (vehicle: SavedCustomerVehicle) => void;
  onDeleteRequest: (vehicle: SavedCustomerVehicle) => void;
}

export default function SavedVehicleCard({
  vehicle,
  onSetDefault,
  onEdit,
  onDeleteRequest,
}: SavedVehicleCardProps) {
  const [copiedVin, setCopiedVin] = useState(false);

  const handleCopyVin = async () => {
    if (!vehicle.vinNumber) return;
    try {
      await navigator.clipboard.writeText(vehicle.vinNumber);
      setCopiedVin(true);
      setTimeout(() => setCopiedVin(false), 2000);
    } catch {
      // تجاهل في حال منع المتصفح الحافظة
    }
  };

  return (
    <article
      className={`rounded-2xl bg-white border transition-all flex flex-col justify-between overflow-hidden ${
        vehicle.isDefault
          ? 'border-emerald-500 ring-2 ring-emerald-500/15 shadow-md'
          : 'border-slate-200 hover:border-slate-300 shadow-sm'
      }`}
    >
      {/* الرأس العلوي للبطاقة */}
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                vehicle.isDefault
                  ? 'bg-[#041523] text-[#FBBF24]'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              <CarFront className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-500">
                  {vehicle.nickname}
                </span>
                {vehicle.isDefault && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black px-2.5 py-0.5">
                    <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                    الافتراضية
                  </span>
                )}
              </div>

              <h3 className="text-lg font-black text-slate-900 mt-0.5">
                {vehicle.brandNameAr} {vehicle.modelNameAr} {vehicle.year}
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                {vehicle.brandNameEn} {vehicle.modelNameEn} • الجيل {vehicle.generationCode}
              </p>
            </div>
          </div>

          {/* أزرار التعديل والحذف */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(vehicle)}
              title="تعديل بيانات السيارة"
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteRequest(vehicle)}
              title="حذف السيارة من المرآب"
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* المواصفات الميكانيكية */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3.5 border border-slate-100 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <Cog className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="font-semibold truncate">{vehicle.engineLabel}</span>
          </div>

          <div className="flex items-center gap-2 text-slate-700">
            <Gauge className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="font-semibold">
              {vehicle.transmissionLabel} • {vehicle.driveTypeLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-700">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="font-semibold">سنة الصنع: {vehicle.year}</span>
          </div>

          {vehicle.factoryColorCode && (
            <div className="flex items-center gap-2 text-slate-700">
              <span className="w-3 h-3 rounded-full bg-slate-300 border border-slate-400 shrink-0" />
              <span className="font-semibold">اللون: {vehicle.factoryColorCode}</span>
            </div>
          )}
        </div>

        {/* شريط رقم الهيكل VIN */}
        {vehicle.vinNumber ? (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50/70 border border-emerald-200 px-3.5 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-emerald-800">
                  رقم الشاصي الموثّق (VIN)
                </p>
                <p
                  dir="ltr"
                  className="text-xs font-mono font-bold text-slate-900 tracking-wider truncate"
                >
                  {vehicle.vinNumber}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyVin}
              className="inline-flex items-center gap-1 rounded-lg bg-white border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 transition shrink-0 cursor-pointer"
            >
              {copiedVin ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-amber-50/80 border border-amber-200 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-amber-800 text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="font-semibold">
                لم يُضف رقم الشاصي بعد (أضفه لدقة 100%)
              </span>
            </div>

            <button
              type="button"
              onClick={() => onEdit(vehicle)}
              className="text-xs font-black text-amber-900 underline hover:text-amber-700 shrink-0 cursor-pointer"
            >
              إضافة VIN
            </button>
          </div>
        )}
      </div>

      {/* شريط الإجراءات السفلي */}
      <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        {!vehicle.isDefault ? (
          <button
            type="button"
            onClick={() => onSetDefault(vehicle.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold px-3 py-2 transition cursor-pointer"
          >
            <Star className="w-3.5 h-3.5 text-amber-500" />
            <span>تعيين كافتراضية</span>
          </button>
        ) : (
          <span className="text-xs font-bold text-emerald-700">
            مفعّلة في شريط البحث
          </span>
        )}

        <div className="flex items-center gap-2">
          <Link
            href={`/rfq/new?vehicleId=${vehicle.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold px-3 py-2 transition"
          >
            <FilePlus2 className="w-3.5 h-3.5 text-amber-600" />
            <span>طلب تسعير</span>
          </Link>

          <Link
            href={`/search?vehicleConfigId=${vehicle.vehicleConfigId}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#041523] hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2 transition"
          >
            <Search className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>تصفح القطع</span>
          </Link>
        </div>
      </div>
    </article>
  );
}