'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShoppingCart,
  Heart,
  Zap,
  ShieldCheck,
  Truck,
  Wrench,
  Store,
  Star,
  Plus,
  Minus,
  Check,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { ProductColorOption, ProductDetailsData, StoreOffer } from '../types';

interface ProductPurchaseBoxProps {
  product: ProductDetailsData;
  selectedOffer: StoreOffer;
  isB2B?: boolean;
  isFavorite?: boolean;
  isAdding?: boolean;
  onAddToCart: (quantity: number, selectedColor: ProductColorOption) => void;
  onExpressBuy: (quantity: number, selectedColor: ProductColorOption) => void;
  onToggleFavorite: () => void;
}

export function ProductPurchaseBox({
  product,
  selectedOffer,
  isB2B = false,
  isFavorite = false,
  isAdding = false,
  onAddToCart,
  onExpressBuy,
  onToggleFavorite,
}: ProductPurchaseBoxProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState<ProductColorOption>(
    product.colors[0] || { name: 'الافتراضي', hex: '#C8922D' }
  );

  const effectivePrice =
    isB2B && selectedOffer.b2bPrice
      ? selectedOffer.b2bPrice
      : selectedOffer.sellingPrice;

  const hasDiscount =
    Boolean(selectedOffer.oldPrice) && (selectedOffer.oldPrice ?? 0) > effectivePrice;
  const discountPercent = hasDiscount
    ? Math.round(
        (((selectedOffer.oldPrice ?? 0) - effectivePrice) /
          (selectedOffer.oldPrice ?? 1)) *
          100
      )
    : 0;

  const inStock = selectedOffer.availableQty > 0;
  const maxQty = Math.max(1, selectedOffer.availableQty || 1);
  const warrantyYears = Math.max(1, Math.round(selectedOffer.warrantyDays / 365));

  return (
    <div
      className="bg-white rounded-3xl border border-[#E5DDD0] p-5 sm:p-7 shadow-sm space-y-5"
      dir="rtl"
    >
      {/* القسم والتقييم */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#FDF8EE] text-[#9A6F26] text-xs font-extrabold">
            {product.categoryName}
          </span>
          <span className="text-xs font-mono text-[#64748B]">
            SKU: {product.sku}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold text-[#141B29]">
          <Star className="w-4 h-4 text-[#C8922D] fill-[#C8922D]" />
          <span>{product.rating.toFixed(1)}</span>
          <span className="text-[#64748B]">({product.reviewsCount} تقييم)</span>
        </div>
      </div>

      {/* الاسم والوصف المختصر */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-[#141B29] leading-snug">
          {product.nameAr}
        </h1>
        {product.nameEn && (
          <p className="text-xs text-[#64748B] font-medium mt-1" dir="ltr">
            {product.nameEn}
          </p>
        )}
        <p className="text-sm text-[#4A5568] mt-3 leading-relaxed">
          {product.description}
        </p>
      </div>

      {/* السعر وتوفير B2B */}
      <div className="rounded-2xl bg-[#FAF8F5] border border-[#E5DDD0] p-4 space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-[#64748B] block mb-1">
              {isB2B && selectedOffer.b2bPrice
                ? 'سعر المهندسين والمشاريع (B2B):'
                : 'السعر شامل الضريبة والتركيب:'}
            </span>
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl sm:text-3xl font-black text-[#141B29]">
                {effectivePrice.toLocaleString('en-US')}
              </span>
              <span className="text-sm font-bold text-[#9A6F26]">ر.ي</span>
              {hasDiscount && (
                <span className="text-sm text-[#94A3B8] line-through">
                  {(selectedOffer.oldPrice ?? 0).toLocaleString('en-US')} ر.ي
                </span>
              )}
            </div>
          </div>

          {hasDiscount && (
            <span className="px-3 py-1 rounded-xl bg-rose-600 text-white text-xs font-black">
              وفّر {discountPercent}%
            </span>
          )}
        </div>

        {!isB2B && selectedOffer.b2bPrice && selectedOffer.b2bPrice < effectivePrice && (
          <p className="text-xs text-[#0F766E] font-bold">
            سعر خاص لمكاتب التصميم والفنادق:{' '}
            {selectedOffer.b2bPrice.toLocaleString('en-US')} ر.ي عند التسجيل كحساب مشاريع.
          </p>
        )}
      </div>

      {/* اختيار اللون / القماش */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-extrabold text-[#141B29]">
            اللون والتنجيد المختار:{' '}
            <span className="text-[#0F766E]">{selectedColor.name}</span>
          </span>
          <span className="text-[#64748B]">متوفر لتغيير اللون عند التفصيل</span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {product.colors.map((clr) => {
            const active = clr.name === selectedColor.name;
            return (
              <button
                key={clr.name}
                type="button"
                onClick={() => setSelectedColor(clr)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'border-[#C8922D] bg-[#FDF8EE] text-[#141B29] ring-2 ring-[#C8922D]/20'
                    : 'border-[#E5DDD0] bg-white text-[#4A5568] hover:border-[#C8922D]'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full border border-black/15 shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: clr.hex }}
                >
                  {active && <Check className="w-2.5 h-2.5 text-white drop-shadow" />}
                </span>
                <span>{clr.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* الكمية والتوفر */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-3">
          <span className="text-xs font-extrabold text-[#141B29]">الكمية:</span>
          <div className="inline-flex items-center border border-[#D4C8B4] rounded-xl bg-[#FAF8F5]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-2.5 text-[#141B29] hover:text-[#9A6F26] cursor-pointer"
              aria-label="تقليل الكمية"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-10 text-center text-sm font-black text-[#141B29]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              className="p-2.5 text-[#141B29] hover:text-[#9A6F26] cursor-pointer"
              aria-label="زيادة الكمية"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="text-xs font-bold">
          {inStock ? (
            <span className="text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl">
              متوفر في المخزون ({selectedOffer.availableQty} قطعة)
            </span>
          ) : (
            <span className="text-rose-700 bg-rose-50 px-3 py-1.5 rounded-xl">
              نفدت الكمية الجاهزة (متاح للتفصيل)
            </span>
          )}
        </div>
      </div>

      {/* أزرار الشراء والسلة */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2">
        <button
          type="button"
          disabled={!inStock || isAdding}
          onClick={() => onAddToCart(quantity, selectedColor)}
          className="sm:col-span-6 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#141B29] hover:bg-[#1E293B] disabled:opacity-50 text-white font-extrabold text-sm shadow-md transition-all cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4 text-[#FBBF24]" />
          <span>{isAdding ? 'جاري الإضافة...' : 'أضف إلى السلة'}</span>
        </button>

        <button
          type="button"
          disabled={!inStock || isAdding}
          onClick={() => onExpressBuy(quantity, selectedColor)}
          className="sm:col-span-4 inline-flex items-center justify-center gap-1.5 py-3.5 px-4 rounded-xl bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 text-white font-extrabold text-sm transition-all cursor-pointer"
        >
          <Zap className="w-4 h-4" />
          <span>شراء فوري</span>
        </button>

        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label="حفظ في المفضلة"
          className={`sm:col-span-2 inline-flex items-center justify-center py-3.5 px-3 rounded-xl border transition-all cursor-pointer ${
            isFavorite
              ? 'bg-rose-50 border-rose-300 text-rose-600'
              : 'bg-[#FAF8F5] border-[#E5DDD0] text-[#4A5568] hover:border-rose-300 hover:text-rose-600'
          }`}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-600' : ''}`} />
        </button>
      </div>

      {/* طلب تفصيل بمقاسات مخصصة */}
      <Link
        href={`/rfq?item=${encodeURIComponent(product.nameAr)}`}
        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-dashed border-[#C8922D] bg-[#FDF8EE] hover:bg-[#FAF0D7] text-[#9A6F26] text-xs font-extrabold transition-colors"
      >
        <Sparkles className="w-4 h-4" />
        <span>هل ترغب بمقاس أو لون قماش مخصص؟ اطلب تسعير تفصيل خاص</span>
      </Link>

      {/* بطاقة المعرض والضمانات */}
      <div className="pt-4 border-t border-slate-100 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-[#C8922D]" />
            <span className="font-bold text-[#64748B]">المعرض المورّد:</span>
            <Link
              href={`/stores/${encodeURIComponent(selectedOffer.slug)}`}
              className="font-black text-[#141B29] hover:text-[#0F766E] underline-offset-4 hover:underline"
            >
              {selectedOffer.storeName}
            </Link>
          </div>
          <span className="text-[#0F766E] font-bold">
            موثوقية {selectedOffer.trustScore}%
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF8F5] text-[#4A5568] font-bold">
            <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
            <span>ضمان {warrantyYears} سنوات</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF8F5] text-[#4A5568] font-bold">
            <Truck className="w-4 h-4 text-[#C8922D] shrink-0" />
            <span>تجهيز خلال {selectedOffer.prepTimeHours} ساعة</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF8F5] text-[#4A5568] font-bold">
            {selectedOffer.assemblyIncluded ? (
              <>
                <Wrench className="w-4 h-4 text-[#0F766E] shrink-0" />
                <span>تركيب منزلي شامل</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-4 h-4 text-[#0F766E] shrink-0" />
                <span>استرجاع {selectedOffer.returnPolicyDays} أيام</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
