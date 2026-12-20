'use client';

import React, { useMemo, useState } from 'react';
import {
  Cpu,
  Car,
  ArrowLeftRight,
  Star,
  Search,
  CheckCircle2,
  Wrench,
  User,
  Copy,
  Check,
} from 'lucide-react';
import { ProductDetailsData } from '../types';

interface ProductSpecsTabsProps {
  product: ProductDetailsData;
}

type TabKey = 'specs' | 'vehicles' | 'references' | 'reviews';

export const ProductSpecsTabs = ({ product }: ProductSpecsTabsProps) => {
  const [activeTab, setActiveTab] = useState<TabKey>('specs');
  const [vehicleQuery, setVehicleQuery] = useState('');
  const [copiedNum, setCopiedNum] = useState<string | null>(null);

  const filteredVehicles = useMemo(() => {
    const q = vehicleQuery.trim().toLowerCase();
    if (!q) return product.compatibleVehicles;
    return product.compatibleVehicles.filter(
      (v) =>
        v.brand.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.years.toLowerCase().includes(q) ||
        v.engine.toLowerCase().includes(q)
    );
  }, [product.compatibleVehicles, vehicleQuery]);

  const handleCopyRef = (num: string) => {
    navigator.clipboard?.writeText(num);
    setCopiedNum(num);
    setTimeout(() => setCopiedNum(null), 1800);
  };

  return (
    <section
      className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden"
      dir="rtl"
    >
      {/* شريط التبويبات المتجاوب */}
      <div
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        className="bg-slate-50/90 border-b border-slate-200/80 px-3 sm:px-5 pt-3 flex items-center gap-1.5 sm:gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden"
      >
        {(
          [
            { key: 'specs', label: 'المواصفات الفنية', icon: Cpu },
            {
              key: 'vehicles',
              label: `السيارات المتوافقة (${product.compatibleVehicles.length})`,
              icon: Car,
            },
            {
              key: 'references',
              label: `الأرقام البديلة (${product.referenceNumbers.length})`,
              icon: ArrowLeftRight,
            },
            {
              key: 'reviews',
              label: `تجارب الورش والمشترين (${product.reviews.length})`,
              icon: Star,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 rounded-t-2xl text-[12.5px] sm:text-[13px] font-black border-b-2 transition-all shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-[#0057FF] border-[#0057FF] shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800 border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* محتوى التبويب النشط */}
      <div className="p-4 sm:p-6">
        {/* 1. المواصفات الفنية */}
        {activeTab === 'specs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in duration-150">
            {product.technicalSpecs.map((spec, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-3.5 flex items-center justify-between gap-3"
              >
                <span className="text-[12px] font-bold text-slate-500">
                  {spec.label}
                </span>
                <span className="text-[12.5px] font-black text-[#0F172A] text-left">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* 2. السيارات المتوافقة */}
        {activeTab === 'vehicles' && (
          <div className="space-y-3.5 animate-in fade-in duration-150">
            <div className="relative max-w-md">
              <input
                type="text"
                value={vehicleQuery}
                onChange={(e) => setVehicleQuery(e.target.value)}
                placeholder="ابحث بالموديل أو سنة الصنع (مثال: كورولا 2020)..."
                className="w-full h-10 pr-9 pl-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#0057FF] outline-none text-[12.5px] font-bold text-slate-800"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
              <table className="w-full text-right border-collapse min-w-[560px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11.5px] font-black text-slate-600">
                  <tr>
                    <th className="py-3 px-4">الشركة والموديل</th>
                    <th className="py-3 px-4">الجيل / السنوات</th>
                    <th className="py-3 px-4">المحرك</th>
                    <th className="py-3 px-4 text-center">الكمية للمركبة</th>
                    <th className="py-3 px-4">ملاحظات التركيب</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[12.5px]">
                  {filteredVehicles.map((v) => (
                    <tr key={v.id} className="hover:bg-blue-50/30">
                      <td className="py-3 px-4 font-black text-[#0F172A]">
                        {v.brand} — {v.model}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-600" dir="ltr">
                        {v.years} ({v.generation})
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-600">
                        {v.engine}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#0057FF] font-black text-xs">
                          {v.requiredQtyPerVehicle} طقم
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-500 text-xs">
                        {v.fitmentNotes || 'مطابق للمواصفات القياسية'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. الأرقام البديلة والمُحدَّثة (Supersessions & Cross-Ref) */}
        {activeTab === 'references' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in duration-150">
            {product.referenceNumbers.map((ref) => (
              <div
                key={ref.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[12px] font-black text-[#0F172A]">
                      {ref.manufacturer}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black ${
                        ref.type === 'supersession_new'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ref.type === 'supersession_old'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-[#0057FF]'
                      }`}
                    >
                      {ref.type === 'supersession_new'
                        ? 'رقم محدّث'
                        : ref.type === 'supersession_old'
                        ? 'رقم سابق'
                        : 'رقم مكافئ'}
                    </span>
                  </div>
                  {ref.note && (
                    <p className="text-[11px] font-bold text-slate-500 mt-1">
                      {ref.note}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyRef(ref.partNumber)}
                  className="h-9 px-3 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 font-mono text-[12px] font-black text-[#0057FF] flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <span dir="ltr">{ref.partNumber}</span>
                  {copiedNum === ref.partNumber ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 4. تقييمات الورش والمشترين */}
        {activeTab === 'reviews' && (
          <div className="space-y-3 animate-in fade-in duration-150">
            {product.reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-[#0A1128] text-[#FDE047] flex items-center justify-center">
                      <User className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-black text-[#0F172A]">
                          {rev.authorName}
                        </span>
                        {rev.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-0.5 text-[10.5px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                            <CheckCircle2 className="w-3 h-3" /> شراء موثق
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-bold text-slate-400">
                        رُكّبت على: {rev.vehicleUsed} • {rev.createdAt}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                </div>

                <p className="text-[12.5px] font-bold text-slate-700 leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};