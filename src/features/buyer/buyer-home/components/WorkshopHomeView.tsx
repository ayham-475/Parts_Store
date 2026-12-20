'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Wrench,
  Car,
  FileText,
  Package,
  ShoppingCart,
  Eye,
  Plus,
  Sparkles,
  ListChecks,
  ArrowLeft,
  BadgePercent,
  Clock,
} from 'lucide-react';

interface WorkshopHomeViewProps {
  workshopName: string;
}

const WORKSHOP_ACTIVE_CARS = [
  {
    id: 'bay-1',
    bayLabel: 'رافعة 1 • عميل صالح',
    carModel: 'تويوتا هايلكس 2022 (2.7L)',
    vin: 'MROEX8CD4N0128841',
  },
  {
    id: 'bay-2',
    bayLabel: 'رافعة 2 • عميل مازن',
    carModel: 'هيونداي سنتافي 2019 (2.4L)',
    vin: 'KMHS381BDKU109422',
  },
  {
    id: 'bay-3',
    bayLabel: 'قسم الكهرباء • عميل طارق',
    carModel: 'تويوتا كامري 2020 (2.5L)',
    vin: '4T1B11HK9LU894310',
  },
];

const WORKSHOP_B2B_CATALOG = [
  {
    id: '1001',
    brand: 'TOYOTA GENUINE',
    name: 'طقم فحمات فرامل أمامية وكالة',
    oem: '04465-02220',
    retailPrice: 20700,
    b2bPrice: 18500,
    availableQty: 18,
    storeName: 'مركز الأمانة للقطع',
    emoji: '🛞',
  },
  {
    id: '1002',
    brand: 'AISIN JAPAN',
    name: 'مضخة مياه محرك (طرمبة ماء)',
    oem: '16100-39466',
    retailPrice: 29000,
    b2bPrice: 25500,
    availableQty: 9,
    storeName: 'مؤسسة الياباني الأصلي',
    emoji: '⚙️',
  },
  {
    id: '1003',
    brand: 'DENSO',
    name: 'فلتر زيت محرك (كرتون / جملة)',
    oem: '90915-YZZD2',
    retailPrice: 5000,
    b2bPrice: 4400,
    availableQty: 65,
    storeName: 'مركز الأمانة للقطع',
    emoji: '🛢️',
  },
  {
    id: '1004',
    brand: 'KYB KOREA',
    name: 'مساعدات أمامية غاز (طقم كامل)',
    oem: '54651-2W000',
    retailPrice: 42000,
    b2bPrice: 36000,
    availableQty: 6,
    storeName: 'العالمية للهيونداي والكيا',
    emoji: '🔩',
  },
];

export function WorkshopHomeView({ workshopName }: WorkshopHomeViewProps) {
  const [selectedBayId, setSelectedBayId] = useState(WORKSHOP_ACTIVE_CARS[0].id);
  const [searchMode, setSearchMode] = useState<'single' | 'bulk'>('single');
  const [singleQuery, setSingleQuery] = useState('');
  const [bulkListText, setBulkListText] = useState('');

  const activeBay =
    WORKSHOP_ACTIVE_CARS.find((b) => b.id === selectedBayId) ??
    WORKSHOP_ACTIVE_CARS[0];

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-16" dir="rtl">
      {/* ================================================================= */}
      {/* 1. مساحة عمل الورشة المعتمدة (B2B Pro Workspace)                   */}
      {/* ================================================================= */}
      <section className="bg-gradient-to-l from-[#0A1128] via-[#0F2147] to-[#051C2C] text-white pt-6 pb-10 sm:pt-8 sm:pb-12 border-b border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-5">
          {/* الترويسة + بطاقة الرافعة/السيارة النشطة */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#FDE047] text-[#0A1128] text-[11px] font-black">
                  حساب ورشة معتمد • أسعار B2B مفعّلة
                </span>
                <span className="text-xs font-bold text-slate-300">
                  {workshopName}
                </span>
              </div>
              <h1 className="text-[21px] sm:text-[27px] font-black leading-tight">
                بوابة التوريد السريع وعروض التسعير للورش
              </h1>
            </div>

            {/* مُبدّل سيارات العملاء داخل الورشة */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
              {WORKSHOP_ACTIVE_CARS.map((bay) => {
                const isSelected = bay.id === selectedBayId;
                return (
                  <button
                    key={bay.id}
                    type="button"
                    onClick={() => setSelectedBayId(bay.id)}
                    className={`px-3.5 py-2.5 rounded-2xl border text-right transition-all shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#FDE047] text-[#0A1128] border-[#FDE047] shadow-lg'
                        : 'bg-white/10 hover:bg-white/15 text-white border-white/15'
                    }`}
                  >
                    <span
                      className={`block text-[10px] font-black ${
                        isSelected ? 'text-amber-950' : 'text-sky-300'
                      }`}
                    >
                      {bay.bayLabel}
                    </span>
                    <span className="block text-[12px] font-black mt-0.5">
                      {bay.carModel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* مربع البحث المزدوج للورش (بحث برقم الشاصي/القطعة OR قائمة صيانة كاملة) */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 text-[#0F172A] shadow-2xl space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSearchMode('single')}
                  className={`h-9 px-4 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                    searchMode === 'single'
                      ? 'bg-[#0A1128] text-[#FDE047]'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>بحث سريع (VIN / OEM)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSearchMode('bulk')}
                  className={`h-9 px-4 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                    searchMode === 'bulk'
                      ? 'bg-[#0A1128] text-[#FDE047]'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>طلب قائمة قطع دفعة واحدة</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-extrabold text-slate-500">
                <Car className="w-4 h-4 text-[#0057FF]" />
                <span>السيارة النشطة:</span>
                <strong className="text-[#0F172A]">{activeBay.carModel}</strong>
                <span
                  dir="ltr"
                  className="hidden sm:inline px-2 py-0.5 rounded bg-slate-100 font-mono text-[10.5px]"
                >
                  VIN: {activeBay.vin}
                </span>
              </div>
            </div>

            {searchMode === 'single' ? (
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
                <div className="flex-1 flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-2xl px-3.5">
                  <Search className="w-5 h-5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={singleQuery}
                    onChange={(e) => setSingleQuery(e.target.value)}
                    placeholder="أدخل رقم القطعة OEM، أو رقم الشاصي VIN (17 خانة)، أو اسم القطعة..."
                    className="w-full h-12 bg-transparent text-[13.5px] font-extrabold outline-none"
                  />
                </div>

                <Link
                  href="/search"
                  className="h-12 px-7 rounded-2xl bg-[#0057FF] hover:bg-blue-700 text-white text-[14px] font-black flex items-center justify-center gap-2 shrink-0"
                >
                  <Search className="w-4 h-4" />
                  <span>بحث بأسعار الورش</span>
                </Link>

                <Link
                  href="/rfq"
                  className="h-12 px-5 rounded-2xl bg-[#FDE047] hover:bg-yellow-300 text-[#0A1128] text-[13.5px] font-black flex items-center justify-center gap-2 shrink-0"
                >
                  <FileText className="w-4 h-4" />
                  <span>طلب تسعيرة جملة (RFQ)</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <textarea
                  rows={2}
                  value={bulkListText}
                  onChange={(e) => setBulkListText(e.target.value)}
                  placeholder="اكتب قائمة القطع المطلوبة لهذه السيارة (مثال: طقم فحمات أمامي + فلتر زيت + 4 بواجي إيريديوم + سير مكينة)..."
                  className="w-full p-3 rounded-2xl bg-slate-50 border border-slate-200 focus:border-[#0057FF] outline-none text-[13px] font-bold"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-500">
                    سيقوم النظام بتجميع القطع من أقل عدد من المتاجر لتوفير رسوم التوصيل
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/rfq"
                      className="h-10 px-5 rounded-xl bg-[#0A1128] text-[#FDE047] text-xs font-black inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إرسال القائمة كطلب تسعير للتجار</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* شريط متابعة عروض التسعير الواردة للورشة */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-white/10 border border-amber-400/30 rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FDE047]/20 text-[#FDE047] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[13px] font-black text-white block">
                    وصلتك 3 عروض أسعار جديدة على طلب #RFQ-8842
                  </span>
                  <span className="text-[11px] font-bold text-slate-300">
                    قطع تويوتا هايلكس 2022 • أقل عرض: 25,500 ر.ي
                  </span>
                </div>
              </div>
              <Link
                href="/rfq"
                className="h-9 px-3.5 rounded-xl bg-[#FDE047] text-[#0A1128] text-xs font-black inline-flex items-center gap-1 shrink-0"
              >
                <span>مقارنة</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white/10 border border-sky-400/25 rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[13px] font-black text-white block">
                    طلبية الورشة #ORD-1029 قيد التجهيز
                  </span>
                  <span className="text-[11px] font-bold text-slate-300">
                    4 أصناف • التوصيل المتوقع خلال 45 دقيقة لمقر الورشة
                  </span>
                </div>
              </div>
              <Link
                href="/orders"
                className="h-9 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-black inline-flex items-center gap-1 shrink-0"
              >
                <span>التتبع</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. كتالوج الورش بأسعار الجملة (B2B Wholesale Pricing)            */}
      {/* ================================================================= */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 mt-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] sm:text-[19px] font-black text-[#0F172A] flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#0057FF]" />
              <span>قطع مطابقة لـ ({activeBay.carModel}) بأسعار الورش</span>
            </h2>
            <p className="text-xs font-bold text-slate-500 mt-0.5">
              تظهر لك أسعار الجملة المعتمدة للورش تلقائياً مع مقدار التوفير
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-black self-start">
            <BadgePercent className="w-4 h-4 text-indigo-600" />
            <span>خصم قطاع الأعمال (B2B) مفعّل</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WORKSHOP_B2B_CATALOG.map((item) => {
            const saving = item.retailPrice - item.b2bPrice;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col justify-between gap-3 hover:border-[#0057FF] hover:shadow-lg transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black">
                      وفّر {saving.toLocaleString()} ر.ي
                    </span>
                    <span className="text-[10.5px] font-extrabold text-slate-500">
                      متوفر: {item.availableQty}
                    </span>
                  </div>

                  <div className="h-28 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-5xl">
                    {item.emoji}
                  </div>

                  <div>
                    <span className="text-[10.5px] font-black text-[#0057FF]">
                      {item.brand} • {item.storeName}
                    </span>
                    <h3 className="text-[13.5px] font-black text-[#0F172A] line-clamp-2 mt-0.5">
                      {item.name}
                    </h3>
                    <p
                      dir="ltr"
                      className="text-[11px] font-mono font-bold text-slate-400 text-right mt-1"
                    >
                      OEM: {item.oem}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[19px] font-black text-[#0F172A]">
                        {item.b2bPrice.toLocaleString()}
                      </span>
                      <span className="text-[11px] font-extrabold text-slate-500">
                        ر.ي (سعر الورشة)
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-400 line-through">
                      سعر الأفراد: {item.retailPrice.toLocaleString()} ر.ي
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/product/${item.id}`}
                      className="w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center justify-center shrink-0"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/cart"
                      className="flex-1 h-10 rounded-xl bg-[#0A1128] hover:bg-[#0057FF] text-[#FDE047] hover:text-white text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>أضف لطلبية الورشة</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}