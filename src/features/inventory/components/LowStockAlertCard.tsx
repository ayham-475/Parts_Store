'use client';

import React, { useState } from 'react';
import { AlertCircle, MapPin, Check, Plus, Disc } from 'lucide-react';
import { InventoryItem } from '../types';

interface LowStockAlertCardProps {
  item: InventoryItem;
  onRestock: (id: string, addedQty: number) => void;
}

export const LowStockAlertCard = ({ item, onRestock }: LowStockAlertCardProps) => {
  const isCritical = item.availableQty === 0;
  const recommendedOrderQty = Math.max(item.minQty * 2 - item.availableQty, item.minQty);
  const [isEditing, setIsEditing] = useState(false);
  const [inputQty, setInputQty] = useState<number>(recommendedOrderQty);

  const handleConfirmRestock = () => {
    if (inputQty > 0) {
      onRestock(item.id, inputQty);
      setIsEditing(false);
    }
  };

  return (
    <div
      className={`bg-white rounded-2xl p-3.5 sm:px-6 sm:py-4 flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-3 border transition-all hover:shadow-2xs ${
        isCritical ? 'border-red-200 bg-red-50/15' : 'border-slate-200/90'
      }`}
      dir="rtl"
    >
      {/* 1. الصنف وموقع الرف + شارة التنبيه في الهاتف */}
      <div className="lg:col-span-5 flex items-start sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#F1F5F9] border border-slate-200/80 flex items-center justify-center shrink-0">
            <Disc className="w-5 h-5 sm:w-6 sm:h-6 text-slate-600" />
          </div>
          <div className="text-right min-w-0">
            <h4 className="text-[13.5px] sm:text-[15px] font-black text-[#0F172A] truncate">
              {item.name}
            </h4>
            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-[#0057FF] border border-blue-200 rounded-md text-[10.5px] font-black">
                <MapPin className="w-3 h-3" />
                <span dir="ltr">{item.location}</span>
              </span>
              <span className="text-[11px] font-bold text-slate-500" dir="ltr">
                SKU: {item.sku}
              </span>
            </div>
          </div>
        </div>

        {/* شارة الحالة تظهر هنا في الهاتف والتابلت فقط */}
        <span
          className={`lg:hidden px-2.5 py-1 rounded-lg text-[10.5px] font-black shrink-0 ${
            isCritical ? 'bg-[#FEE2E2] text-[#DC2626]' : 'bg-[#FEF3C7] text-[#D97706]'
          }`}
        >
          {isCritical ? 'نافد (حرج)' : 'منخفض'}
        </span>
      </div>

      {/* شريط الأرقام المصغر للهواتف والتابلت (< lg) */}
      <div className="lg:hidden grid grid-cols-3 gap-2 bg-slate-50 rounded-xl p-2 border border-slate-100 text-center">
        <div>
          <span className="block text-[10px] font-bold text-slate-400">المتبقي</span>
          <span
            className={`text-[14px] font-black ${
              isCritical ? 'text-red-600' : 'text-orange-500'
            }`}
          >
            {item.availableQty}
          </span>
        </div>
        <div className="border-x border-slate-200/70">
          <span className="block text-[10px] font-bold text-slate-400">الحد الأدنى</span>
          <span className="text-[14px] font-black text-slate-700">{item.minQty}</span>
        </div>
        <div>
          <span className="block text-[10px] font-bold text-slate-400">المقترح طلبه</span>
          <span className="text-[14px] font-black text-[#0057FF]">+{recommendedOrderQty}</span>
        </div>
      </div>

      {/* 2. الكمية المتبقية (حاسوب) */}
      <div className="hidden lg:block lg:col-span-2 text-center">
        <span
          className={`text-[18px] font-black ${
            isCritical ? 'text-red-600' : 'text-orange-500'
          }`}
        >
          {item.availableQty}
        </span>
        <p className="text-[10px] font-bold text-slate-400">
          المقترح طلبه: +{recommendedOrderQty}
        </p>
      </div>

      {/* 3. الحد الأدنى المطلوب (حاسوب) */}
      <div className="hidden lg:block lg:col-span-2 text-center">
        <span className="text-[15px] font-black text-slate-600">{item.minQty}</span>
      </div>

      {/* 4. مستوى التنبيه (حاسوب) */}
      <div className="hidden lg:block lg:col-span-1 text-center">
        <span
          className={`inline-flex items-center justify-center min-w-[90px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-black ${
            isCritical ? 'bg-[#FEE2E2] text-[#DC2626]' : 'bg-[#FEF3C7] text-[#D97706]'
          }`}
        >
          {isCritical ? 'نافد (حرج)' : 'منخفض'}
        </span>
      </div>

      {/* 5. إجراء التغذية السريع (جميع الشاشات) */}
      <div className="lg:col-span-2 flex justify-end">
        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className={`w-full lg:max-w-[145px] h-10 rounded-xl text-[12px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-[0.98] ${
              isCritical
                ? 'bg-[#0057FF] hover:bg-blue-700 text-white shadow-xs shadow-blue-500/20'
                : 'bg-[#EFF6FF] hover:bg-blue-100 text-[#0057FF] border border-blue-200'
            }`}
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>{isCritical ? 'تغذية عاجلة' : 'تغذية المخزون'}</span>
          </button>
        ) : (
          <div className="w-full lg:w-auto flex items-center justify-between gap-1.5 bg-slate-50 p-1 rounded-xl border border-blue-300">
            <input
              type="number"
              min={1}
              value={inputQty}
              onChange={(e) => setInputQty(Number(e.target.value))}
              className="flex-1 lg:w-16 h-8 px-2 rounded-lg bg-white border border-slate-200 text-center text-[13px] font-black text-[#0F172A] outline-none"
              dir="ltr"
            />
            <button
              type="button"
              onClick={handleConfirmRestock}
              title="اعتماد التغذية"
              className="h-8 px-3 lg:px-0 lg:w-8 rounded-lg bg-[#059669] hover:bg-emerald-700 text-white flex items-center justify-center gap-1 text-xs font-black cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span className="lg:hidden">تأكيد</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface LowStockAlertsListProps {
  items: InventoryItem[];
  onRestock: (id: string, addedQty: number) => void;
}

export const LowStockAlertsList = ({ items, onRestock }: LowStockAlertsListProps) => {
  return (
    <div className="space-y-3.5 sm:space-y-4 animate-in fade-in duration-300" dir="rtl">
      {/* شريط التنبيه الأحمر */}
      <div className="bg-[#FEF2F2] border border-red-200 rounded-2xl p-3.5 sm:p-4 flex items-start sm:items-center gap-3">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
          <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div>
          <h3 className="text-[13px] sm:text-[14px] font-black text-red-700 leading-snug">
            تنبيه: لديك {items.length} أصناف وصلت إلى الحد الأدنى أو نفدت تماماً
          </h3>
          <p className="text-[11px] sm:text-[12px] font-bold text-red-600/90 mt-0.5 leading-relaxed">
            يرجى تغذية المخزون أو تصدير أمر شراء للموردين لضمان استمرار ظهور القطع للعملاء.
          </p>
        </div>
      </div>

      {/* شريط عناوين الأعمدة (يظهر في الحاسوب فقط) */}
      <div className="hidden lg:grid bg-[#E9EEF5] rounded-xl px-6 py-3.5 grid-cols-12 items-center text-[12.5px] font-extrabold text-slate-700">
        <div className="col-span-5 text-right">الصنف والرقم المرجعي وموقع الرف</div>
        <div className="col-span-2 text-center">الكمية المتبقية</div>
        <div className="col-span-2 text-center">الحد الأدنى المطلوب</div>
        <div className="col-span-1 text-center">مستوى التنبيه</div>
        <div className="col-span-2 text-left pl-4">إجراء التغذية السريع</div>
      </div>

      {/* قائمة البطاقات مع تمرير ناعم ومخفي */}
      <div
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        className="space-y-2.5 sm:space-y-3 overflow-y-auto max-h-[62dvh] lg:max-h-[500px] overscroll-contain scroll-smooth [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => (
          <LowStockAlertCard key={item.id} item={item} onRestock={onRestock} />
        ))}
      </div>
    </div>
  );
};