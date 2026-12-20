'use client';

import React, { useState } from 'react';
import {
  RotateCcw,
  Plus,
  Minus,
  ShoppingCart,
  Check,
  Package,
  Sparkles,
  Store,
} from 'lucide-react';
import { useToast } from "../../../../Hooks/UseContext/useToast"

export interface FrequentReorderItem {
  id: string;
  name: string;
  oemNumber: string;
  brand: string;
  compatibleSummary: string;
  storeName: string;
  retailPriceYer: number;
  b2bPriceYer: number;
  defaultReorderQty: number;
  lastOrderedText: string;
  timesOrderedByWorkshop: number;
}

export interface FrequentWorkshopReordersProps {
  items?: FrequentReorderItem[];
  onQuickReorder?: (item: FrequentReorderItem, qty: number) => void;
  onBulkReorderAll?: (
    entries: { item: FrequentReorderItem; qty: number }[]
  ) => void;
}

const DEFAULT_FREQUENT_ITEMS: FrequentReorderItem[] = [
  {
    id: 're-1',
    name: 'فلتر زيت محرك تويوتا الأصلي (كرتون 10 حبات)',
    oemNumber: '90915-YZZD2',
    brand: 'TOYOTA GENUINE',
    compatibleSummary: 'كامري • كورولا • هايلكس • راف فور',
    storeName: 'مركز الأمانة لتوريد الورش',
    retailPriceYer: 50000,
    b2bPriceYer: 42000,
    defaultReorderQty: 1,
    lastOrderedText: 'قبل 4 أيام',
    timesOrderedByWorkshop: 14,
  },
  {
    id: 're-2',
    name: 'طقم فحمات فرامل أمامية سيراميك',
    oemNumber: '04465-02220',
    brand: 'TOYOTA GENUINE',
    compatibleSummary: 'كورولا 2014 - 2019',
    storeName: 'مركز الأمانة لتوريد الورش',
    retailPriceYer: 20700,
    b2bPriceYer: 18500,
    defaultReorderQty: 2,
    lastOrderedText: 'قبل أسبوع',
    timesOrderedByWorkshop: 9,
  },
  {
    id: 're-3',
    name: 'طقم بواجي ليزر إيريديوم (4 حبات)',
    oemNumber: '90919-01253',
    brand: 'DENSO',
    compatibleSummary: 'تويوتا 4 سلندر 2.0L / 2.5L',
    storeName: 'قمة المحركات والزيوت',
    retailPriceYer: 16500,
    b2bPriceYer: 14500,
    defaultReorderQty: 3,
    lastOrderedText: 'قبل 9 أيام',
    timesOrderedByWorkshop: 11,
  },
  {
    id: 're-4',
    name: 'فلتر هواء مكيف كربوني',
    oemNumber: '87139-YZZ01',
    brand: 'BOSCH',
    compatibleSummary: 'تويوتا ولكزس متعدد الموديلات',
    storeName: 'الرواد للقطع اليابانية (جملة)',
    retailPriceYer: 8500,
    b2bPriceYer: 7200,
    defaultReorderQty: 4,
    lastOrderedText: 'قبل 12 يوماً',
    timesOrderedByWorkshop: 7,
  },
];

export function FrequentWorkshopReorders({
  items = DEFAULT_FREQUENT_ITEMS,
  onQuickReorder,
  onBulkReorderAll,
}: FrequentWorkshopReordersProps) {
  const { toast } = useToast();

  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    Object.fromEntries(items.map((i) => [i.id, i.defaultReorderQty]))
  );
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const updateQty = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, (prev[id] ?? 1) + delta),
    }));
  };

  const handleReorderSingle = (item: FrequentReorderItem) => {
    const qty = quantities[item.id] ?? item.defaultReorderQty;
    onQuickReorder?.(item, qty);
    setAddedIds((prev) => ({ ...prev, [item.id]: true }));
    toast.success(
      `أُضيفت (${qty}) من "${item.name}" إلى طلبية الورشة`,
      `السعر الإجمالي: ${(item.b2bPriceYer * qty).toLocaleString()} ر.ي`
    );

    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [item.id]: false }));
    }, 2000);
  };

  const handleReorderAll = () => {
    const entries = items.map((item) => ({
      item,
      qty: quantities[item.id] ?? item.defaultReorderQty,
    }));
    onBulkReorderAll?.(entries);
    const total = entries.reduce(
      (sum, e) => sum + e.item.b2bPriceYer * e.qty,
      0
    );
    toast.success(
      `تمت إضافة جميع الأصناف الاستهلاكية (${entries.length}) لطلبية الورشة`,
      `الإجمالي بسعر الجملة: ${total.toLocaleString()} ر.ي`
    );
  };

  return (
    <section className="py-10 sm:py-14 bg-white border-t border-slate-100 font-sans" dir="rtl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* الترويسة */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-700 mb-0.5">
                <Sparkles className="w-3 h-3" />
                <span>توريد بنقرة واحدة</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                إعادة الطلب السريع للورشة
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-0.5">
                القطع الاستهلاكية الأكثر طلباً في ورشتك مع كمياتك المعتادة وأسعار الجملة B2B.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReorderAll}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#0A1128] hover:bg-[#0057FF] text-[#FDE047] hover:text-white text-xs sm:text-sm font-black transition-all active:scale-[0.98] cursor-pointer shadow-sm"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>إعادة طلب القائمة بالكامل</span>
          </button>
        </div>

        {/* شبكة بطاقات إعادة الطلب */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {items.map((item) => {
            const qty = quantities[item.id] ?? item.defaultReorderQty;
            const totalB2B = item.b2bPriceYer * qty;
            const savingTotal =
              (item.retailPriceYer - item.b2bPriceYer) * qty;
            const isAdded = Boolean(addedIds[item.id]);

            return (
              <div
                key={item.id}
                className="bg-[#F8FAFC] hover:bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-lg transition-all p-4 flex flex-col justify-between"
              >
                <div>
                  {/* شارة التكرار والمورد */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-lg bg-amber-100/80 text-amber-900 text-[10.5px] font-black">
                      طُلبت {item.timesOrderedByWorkshop} مرة
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">
                      {item.lastOrderedText}
                    </span>
                  </div>

                  {/* الماركة واسم القطعة */}
                  <div className="flex items-start gap-2.5 mb-2.5">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                      <Package className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span
                        dir="ltr"
                        className="block text-[10px] font-black text-[#FF5A00] uppercase"
                      >
                        {item.brand}
                      </span>
                      <h3 className="text-xs sm:text-[13.5px] font-black text-slate-900 leading-snug line-clamp-2">
                        {item.name}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 mb-2">
                    <span
                      dir="ltr"
                      className="px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-[10.5px] font-bold text-slate-700"
                    >
                      {item.oemNumber}
                    </span>
                    <span className="text-[10.5px] font-bold text-slate-500 truncate">
                      {item.compatibleSummary}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500 mb-4">
                    <Store className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{item.storeName}</span>
                  </div>
                </div>

                {/* السعر وعداد الكمية وزر الإضافة */}
                <div className="pt-3 border-t border-slate-200/80 space-y-3">
                  <div className="flex items-end justify-between">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400">
                        إجمالي سعر الورشة
                      </span>
                      <div className="flex items-baseline gap-1">
                        <span
                          dir="ltr"
                          className="text-lg font-black text-slate-900"
                        >
                          {totalB2B.toLocaleString()}
                        </span>
                        <span className="text-xs font-bold text-slate-600">
                          ر.ي
                        </span>
                      </div>
                    </div>

                    {savingTotal > 0 && (
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-black">
                        توفير {savingTotal.toLocaleString()} ر.ي
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* عداد الكمية */}
                    <div className="flex items-center bg-white border border-slate-200 rounded-xl h-10 px-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        aria-label="إنقاص الكمية"
                        className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-black text-slate-900">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        aria-label="زيادة الكمية"
                        className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* زر إعادة الطلب */}
                    <button
                      type="button"
                      onClick={() => handleReorderSingle(item)}
                      className={`flex-1 h-10 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                        isAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#0057FF] hover:bg-[#0046CC] text-white'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>تمت الإضافة</span>
                        </>
                      ) : (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>اطلب الآن</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}