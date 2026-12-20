'use client';

import React from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  FilePlus2,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { SavedCustomerVehicle } from '../garage.types';

interface ActiveVehicleBannerProps {
  vehicle: SavedCustomerVehicle | undefined;
  onOpenAddModal: () => void;
}

export default function ActiveVehicleBanner({
  vehicle,
  onOpenAddModal,
}: ActiveVehicleBannerProps) {
  if (!vehicle) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-center space-y-3">
        <p className="text-base font-bold text-slate-800">
          لا توجد سيارة نشطة في مرآبك حالياً
        </p>
        <p className="text-sm text-slate-500">
          أضف سيارتك الأولى لتفعيل فلترة التوافق التلقائية في المتجر وطلبات التسعير.
        </p>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#041523] text-white text-sm font-bold px-4 py-2.5 hover:bg-slate-800 transition cursor-pointer"
        >
          <span>أضف سيارتك الآن</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="flex items-start gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
          <CheckCircle2 className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
              المركبة النشطة للبحث
            </span>
            <span className="text-xs font-bold text-emerald-800">
              ({vehicle.nickname})
            </span>
            {vehicle.verificationSource === 'vin_decoded' && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-white px-2.5 py-0.5 rounded-full border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                بصمة VIN دقيقة
              </span>
            )}
          </div>

          <h2 className="text-lg font-black text-slate-900">
            {vehicle.brandNameAr} {vehicle.modelNameAr} {vehicle.year}{' '}
            <span className="text-sm font-bold text-slate-500">
              ({vehicle.generationCode})
            </span>
          </h2>

          <p className="text-xs md:text-sm text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <Wrench className="w-3.5 h-3.5 text-slate-400" />
              {vehicle.engineLabel}
            </span>
            <span>•</span>
            <span>{vehicle.transmissionLabel}</span>
            <span>•</span>
            <span>{vehicle.driveTypeLabel}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <Link
          href={`/search?vehicleConfigId=${vehicle.vehicleConfigId}`} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs md:text-sm font-bold px-4 py-2.5 transition shadow-sm" > <Search className="w-4 h-4" /> <span>تصفح {vehicle.compatiblePartsCount} قطعة مطابقة</span> </Link>  <Link href={`/rfq/new?vehicleId=${vehicle.id}`}
          className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs md:text-sm font-bold px-4 py-2.5 transition"
        >
          <FilePlus2 className="w-4 h-4 text-amber-600" />
          <span>اطلب قطعة لهذه السيارة</span>
        </Link>
      </div>
    </div>
  );
}