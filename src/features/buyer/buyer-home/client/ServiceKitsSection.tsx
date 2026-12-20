'use client';

import React, { useState } from 'react';
import {
  PackageCheck,
  CheckCircle2,
  ShoppingCart,
  ShieldCheck,
  Sparkles,
  Store,
  Check,
  Car,
} from 'lucide-react';
import { useToast } from '../../../../Hooks/UseContext/useToast';

export interface ServiceKitComponentItem {
  name: string;
  oemOrBrand: string;
  qty: number;
}

export interface ServiceKitOffer {
  id: string;
  title: string;
  mileageBadge: string;
  compatibleVehicle: string;
  storeName: string;
  warrantyDays: number;
  individualTotalYer: number;
  kitBundlePriceYer: number;
  includedParts: ServiceKitComponentItem[];
}

export interface ServiceKitsSectionProps {
  kits?: ServiceKitOffer[];
  onAddKitToCart?: (kit: ServiceKitOffer) => void;
}

const DEFAULT_SERVICE_KITS: ServiceKitOffer[] = [
  {
    id: 'kit-10k',
    title: 'باقة الصيانة الدورية السريعة (فلاتر كاملة)',
    mileageBadge: 'كل 10,000 كم',
    compatibleVehicle: 'تويوتا كورولا / كامري (2018 - 2024)',
    storeName: 'مركز الأمانة لقطع تويوتا',
    warrantyDays: 90,
    individualTotalYer: 23500,
    kitBundlePriceYer: 19800,
    includedParts: [
      { name: 'فلتر زيت محرك أصلي وكالة', oemOrBrand: '90915-YZZD2', qty: 1 },
      { name: 'فلتر هواء المحرك', oemOrBrand: 'DENSO OEM', qty: 1 },
      { name: 'فلتر هواء المكيف كربوني', oemOrBrand: 'BOSCH', qty: 1 },
      { name: 'وردة صرة الزيت النحاسية', oemOrBrand: 'Toyota Genuine', qty: 1 },
    ],
  },
  {
    id: 'kit-40k',
    title: 'باقة تصفية المحرك وتوفير الوقود الشاملة',
    mileageBadge: 'صيانة 40,000 كم',
    compatibleVehicle: 'تويوتا كامري / راف فور 2.5L',
    storeName: 'قمة المحركات والزيوت',
    warrantyDays: 180,
    individualTotalYer: 38000,
    kitBundlePriceYer: 32500,
    includedParts: [
      { name: 'طقم بواجي ليزر إيريديوم (4 حبات)', oemOrBrand: 'NGK Iridium', qty: 1 },
      { name: 'فلتر بنزين أصلي', oemOrBrand: 'Toyota Genuine', qty: 1 },
      { name: 'فلتر هواء محرك عالي التدفق', oemOrBrand: 'DENSO', qty: 1 },
    ],
  },
  {
    id: 'kit-brakes',
    title: 'باقة تجديد الفرامل الأمامية والخلفية',
    mileageBadge: 'أمان القيادة',
    compatibleVehicle: 'تويوتا كورولا (2014 - 2019)',
    storeName: 'الرواد لقطع الغيار اليابانية',
    warrantyDays: 180,
    individualTotalYer: 41000,
    kitBundlePriceYer: 35900,
    includedParts: [
      { name: 'طقم فحمات فرامل أمامية سيراميك', oemOrBrand: '04465-02220', qty: 1 },
      { name: 'طقم فحمات فرامل خلفية سيراميك', oemOrBrand: '04466-02181', qty: 1 },
      { name: 'عبوة زيت فرامل DOT-4 أصلية', oemOrBrand: 'BOSCH DOT4', qty: 1 },
    ],
  },
];

export function ServiceKitsSection({
  kits = DEFAULT_SERVICE_KITS,
  onAddKitToCart,
}: ServiceKitsSectionProps) {
  const { toast } = useToast();
  const [addedKitIds, setAddedKitIds] = useState<Record<string, boolean>>({});

  const handleAddBundle = (kit: ServiceKitOffer) => {
    onAddKitToCart?.(kit);
    setAddedKitIds((prev) => ({ ...prev, [kit.id]: true }));
    toast.success(
      `تمت إضافة "${kit.title}" (${kit.includedParts.length} قطع) إلى السلة`,
      `وفّرت ${(kit.individualTotalYer - kit.kitBundlePriceYer).toLocaleString()} ر.ي`
    );

    setTimeout(() => {
      setAddedKitIds((prev) => ({ ...prev, [kit.id]: false }));
    }, 2200);
  };

  return (
    <section className="py-10 sm:py-16 bg-gradient-to-b from-[#F8FAFC] to-white font-sans" dir="rtl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* ترويسة القسم */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <PackageCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-700 mb-0.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>وفّر الوقت والمال • باقات جاهزة</span>
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-[28px] font-black text-slate-900">
                باقات الصيانة الدورية المجمّعة
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-0.5">
                جمعنا لك كل القطع المطلوبة لكل صيانة في باقة واحدة متوافقة بسعر مخفّض وبنقرة واحدة.
              </p>
            </div>
          </div>
        </div>

        {/* بطاقات الباقات */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
          {kits.map((kit) => {
            const saving = kit.individualTotalYer - kit.kitBundlePriceYer;
            const savingPercent = Math.round(
              (saving / kit.individualTotalYer) * 100
            );
            const isAdded = Boolean(addedKitIds[kit.id]);

            return (
              <div
                key={kit.id}
                className="bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-300 shadow-xs hover:shadow-[0_16px_38px_rgba(15,23,42,0.07)] transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* الشريط العلوي للباقة */}
                  <div className="bg-[#041827] px-5 py-4 text-white">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#38BDF8]/20 border border-[#38BDF8]/40 text-[#7DD3FC] text-[10.5px] font-black">
                        {kit.mileageBadge}
                      </span>
                      {saving > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10.5px] font-black">
                          وفّر {savingPercent}% ({saving.toLocaleString()} ر.ي)
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-black leading-snug">
                      {kit.title}
                    </h3>

                    <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-300 mt-2">
                      <Car className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                      <span className="truncate">{kit.compatibleVehicle}</span>
                    </div>
                  </div>

                  {/* قائمة القطع المشمولة في الباقة */}
                  <div className="p-5">
                    <span className="block text-[11px] font-black text-slate-400 mb-3">
                      محتويات الباقة ({kit.includedParts.length} قطع متكاملة):
                    </span>

                    <ul className="space-y-2.5 mb-4">
                      {kit.includedParts.map((part, idx) => (
                        <li
                          key={idx}
                          className="flex items-start justify-between gap-2 text-xs bg-slate-50/90 px-3 py-2 rounded-xl border border-slate-100"
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span className="font-extrabold text-slate-800 leading-snug">
                              {part.name}
                            </span>
                          </div>
                          <span
                            dir="ltr"
                            className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono text-[10px] font-bold text-slate-600 shrink-0"
                          >
                            {part.oemOrBrand}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* المتجر والضمان */}
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pt-2 border-t border-slate-100">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Store className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{kit.storeName}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-blue-600 shrink-0">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>ضمان {kit.warrantyDays} يوم</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* السعر وزر إضافة الباقة كاملة */}
                <div className="px-5 pb-5 pt-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span
                        dir="ltr"
                        className="text-xl sm:text-2xl font-black text-slate-900"
                      >
                        {kit.kitBundlePriceYer.toLocaleString()}
                      </span>
                      <span className="text-xs font-bold text-slate-700">
                        ر.ي
                      </span>
                    </div>
                    <span className="block text-[11px] font-bold text-slate-400 line-through">
                      سعر القطع منفردة: {kit.individualTotalYer.toLocaleString()} ر.ي
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddBundle(kit)}
                    className={`h-11 px-4 sm:px-5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-xs shrink-0 ${
                      isAdded
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0057FF] hover:bg-[#0046CC] text-white'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>أُضيفت الباقة</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" />
                        <span>أضف الباقة للسلة</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}