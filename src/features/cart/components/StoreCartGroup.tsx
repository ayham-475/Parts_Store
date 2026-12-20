'use client';

import React, { useRef } from 'react';
import {
  Store,
  BadgeCheck,
  Star,
  MapPin,
  Clock,
  Truck,
  RotateCcw,
  ChevronsUpDown,
} from 'lucide-react';
import { BuyerMode, CartItemUI, StoreGroupInfo } from '../types';
import { CartItemCard } from './CartItemCard';

interface StoreCartGroupProps {
  store: StoreGroupInfo;
  items: CartItemUI[];
  buyerMode: BuyerMode;
  onToggleStoreSelect: (storeId: string, selectAll: boolean) => void;
  onToggleItemSelect: (id: string) => void;
  onUpdateQty: (id: string, nextQty: number) => void;
  onSaveForLater: (id: string) => void;
  onRemove: (id: string) => void;
}

export const StoreCartGroup = React.memo (({
  store,
  items,
  buyerMode,
  onToggleStoreSelect,
  onToggleItemSelect,
  onUpdateQty,
  onSaveForLater,
  onRemove,
}: StoreCartGroupProps) => {
  const itemsListRef = useRef<HTMLDivElement | null>(null);

  const allSelected = items.length > 0 && items.every((i) => i.isSelected);
  const selectedItems = items.filter((i) => i.isSelected);

  const storeSubtotal = selectedItems.reduce((acc, item) => {
    const unit =
      buyerMode === 'b2b' && item.b2bUnitPriceYer
        ? item.b2bUnitPriceYer
        : item.currentUnitPriceYer;
    return acc + unit * item.quantity;
  }, 0);

  const remainingForFreeShipping = Math.max(
    0,
    store.freeShippingThresholdYer - storeSubtotal
  );
  const shippingProgressPct = Math.min(
    100,
    Math.round((storeSubtotal / store.freeShippingThresholdYer) * 100)
  );
  const isFreeShippingUnlocked =
    storeSubtotal > 0 && remainingForFreeShipping === 0;

  const hasInnerScroll = items.length > 2;

  const handleScrollItems = () => {
    const el = itemsListRef.current;
    if (!el) return;
    const isNearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 16;
    el.scrollTo({
      top: isNearBottom ? 0 : el.scrollHeight,
      behavior: 'smooth',
    });
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
      {/* 1. ترويسة المتجر (ثابتة أعلى البطاقة) */}
      <div className="bg-slate-50/95 border-b border-slate-200/80 px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={() => onToggleStoreSelect(store.storeId, !allSelected)}
            aria-label={`تحديد كل قطع ${store.storeName}`}
            className="w-5 h-5 rounded-md border-slate-300 text-[#0057FF] focus:ring-[#0057FF] cursor-pointer shrink-0"
          />

          <div className="w-10 h-10 rounded-xl bg-[#0A1128] text-[#FDE047] flex items-center justify-center shrink-0 shadow-2xs">
            <Store className="w-5 h-5" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="text-[14px] sm:text-[15px] font-black text-[#0F172A] truncate">
                {store.storeName}
              </h2>
              {store.isVerified && (
                <BadgeCheck className="w-4 h-4 text-[#0057FF] shrink-0" />
              )}
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-700 text-[10.5px] font-black">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {store.trustScore}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-200/70 text-slate-700 text-[10.5px] font-black">
                {items.length} {items.length === 1 ? 'قطعة' : 'قطع'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-slate-500 mt-0.5">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" />
                {store.city}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-emerald-500" />
                تجهيز خلال {store.preparationHours} ساعة
              </span>
              <span className="inline-flex items-center gap-1">
                <RotateCcw className="w-3 h-3 text-blue-500" />
                استرجاع {store.returnPolicyDays} أيام
              </span>
            </div>
          </div>
        </div>

        {/* شارة تكلفة التوصيل الخاصة بهذا المتجر */}
        <div className="flex items-center justify-between sm:justify-end gap-2 bg-white border border-slate-200/80 rounded-xl px-3 py-1.5 shrink-0">
          <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-slate-600">
            <Truck className="w-4 h-4 text-[#0057FF]" />
            <span>الشحن:</span>
          </div>
          {selectedItems.length === 0 ? (
            <span className="text-[11.5px] font-bold text-slate-400">—</span>
          ) : isFreeShippingUnlocked ? (
            <span className="text-[11.5px] font-black text-emerald-600">
              مجاني 🎉
            </span>
          ) : (
            <span className="text-[12px] font-black text-[#0F172A]">
              {store.shippingFeeYer.toLocaleString()} ر.ي
            </span>
          )}
        </div>
      </div>

      {/* 2. شريط تحفيز الشحن المجاني الخاص بالمتجر */}
      {selectedItems.length > 0 && (
        <div
          className={`px-4 sm:px-5 py-2 border-b text-[11.5px] font-bold flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0 ${
            isFreeShippingUnlocked
              ? 'bg-emerald-50/70 border-emerald-100 text-emerald-800'
              : 'bg-blue-50/40 border-slate-100 text-slate-700'
          }`}
        >
          <span>
            {isFreeShippingUnlocked ? (
              <>
                مبارك! حصلت على <strong>توصيل مجاني</strong> لهذا الطرد من{' '}
                {store.storeName}.
              </>
            ) : (
              <>
                أضف قطعاً بقيمة{' '}
                <strong className="text-[#0057FF]">
                  {remainingForFreeShipping.toLocaleString()} ر.ي
                </strong>{' '}
                من نفس المتجر للحصول على توصيل مجاني.
              </>
            )}
          </span>
          <div className="w-full sm:w-36 h-1.5 rounded-full bg-slate-200 overflow-hidden shrink-0">
            <div
              style={{ width: `${shippingProgressPct}%` }}
              className={`h-full rounded-full transition-all duration-300 ${
                isFreeShippingUnlocked ? 'bg-emerald-500' : 'bg-[#0057FF]'
              }`}
            />
          </div>
        </div>
      )}

      {/* 3. قائمة القطع داخل المتجر الواحد (سكرول مخفي وناعم) */}
      <div
        ref={itemsListRef}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        className="divide-y divide-slate-100 max-h-[380px] sm:max-h-[430px] overflow-y-auto scroll-smooth [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => (
          <CartItemCard
            key={item.id}
            item={item}
            buyerMode={buyerMode}
            onToggleSelect={onToggleItemSelect}
            onUpdateQty={onUpdateQty}
            onSaveForLater={onSaveForLater}
            onRemove={onRemove}
          />
        ))}
      </div>

      {/* 4. مؤشر التمرير الناعم عند تعدد القطع لدى نفس التاجر */}
      {hasInnerScroll && (
        <div className="bg-slate-50/90 border-t border-slate-100 px-4 py-2 flex items-center justify-between text-[11px] font-bold text-slate-500 shrink-0">
          <span>
            مرّر داخل القائمة لمراجعة جميع قطع المتجر ({items.length} قطع)
          </span>
          <button
            type="button"
            onClick={handleScrollItems}
            className="inline-flex items-center gap-1 text-[#0057FF] hover:text-blue-700 font-black cursor-pointer"
          >
            <ChevronsUpDown className="w-3.5 h-3.5" />
            <span>تنقل سريع</span>
          </button>
        </div>
      )}
    </section>
  );
});