'use client';

import React from 'react';
import { Car, Plus, ShieldCheck, Sparkles } from 'lucide-react';

interface GarageHeaderStatsProps {
  totalVehicles: number;
  vinVerifiedCount: number;
  onOpenAddModal: () => void;
}

export default function GarageHeaderStats({
  totalVehicles,
  vinVerifiedCount,
  onOpenAddModal,
}: GarageHeaderStatsProps) {
  return (
    <section className="rounded-3xl bg-gradient-to-l from-[#041523] via-[#08243b] to-[#0d3352] text-white p-6 md:p-8 shadow-lg border border-slate-800">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 border border-amber-400/30 px-3.5 py-1 text-xs font-bold text-amber-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ضمان التوافق الذكي 100%</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-black tracking-tight">
            مرآبي الخاص (My Garage)
          </h1>

          <p className="text-sm md:text-base text-slate-300 leading-relaxed">
            احفظ سياراتك مرة واحدة برقم الشاصي (VIN) أو المواصفات الدقيقة لتصفح القطع المطابقة
            لها فوراً دون أخطاء تركيب أو مرتجعات.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1.5 text-slate-300 text-xs font-semibold mb-1">
                <Car className="w-4 h-4 text-amber-400" />
                <span>السيارات المحفوظة</span>
              </div>
              <p className="text-xl font-black text-white">{totalVehicles}</p>
            </div>

            <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1.5 text-slate-300 text-xs font-semibold mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>موثّقة بـ VIN</span>
              </div>
              <p className="text-xl font-black text-emerald-300">{vinVerifiedCount}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FBBF24] hover:bg-amber-400 text-[#041523] font-black text-sm px-5 py-3.5 shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>إضافة سيارة جديدة</span>
          </button>
        </div>
      </div>
    </section>
  );
}