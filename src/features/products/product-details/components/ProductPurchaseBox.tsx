'use client';

import React from 'react';
import {
  ShoppingCart,
  Zap,
  Heart,
  Share2,
  Plus,
  Minus,
  Store,
  BadgeCheck,
  Star,
  MapPin,
  ShieldCheck,
  RotateCcw,
  Clock,
  Truck,
  Wrench,
  User,
  FileText,
} from 'lucide-react';
import { BuyerMode, StoreOfferItem } from '../types';

interface ProductPurchaseBoxProps {
  offer: StoreOfferItem;
  quantity: number;
  buyerMode: BuyerMode;
  isFavorite: boolean;
  isCarCompatible: boolean;
  onBuyerModeChange: (mode: BuyerMode) => void;
  onQuantityChange: (nextQty: number) => void;
  onAddToCart: () => void;
  onExpressBuy: () => void;
  onToggleFavorite: () => void;
  onShare: () => void;
  onRequestRfq: () => void;
}

export const ProductPurchaseBox = ({
  offer,
  quantity,
  buyerMode,
  isFavorite,
  isCarCompatible,
  onBuyerModeChange,
  onQuantityChange,
  onAddToCart,
  onExpressBuy,
  onToggleFavorite,
  onShare,
  onRequestRfq,
}: ProductPurchaseBoxProps) => {
  const unitPrice =
    buyerMode === 'b2b' && offer.b2bPriceYer
      ? offer.b2bPriceYer
      : offer.sellingPriceYer;

  const totalPrice = unitPrice * quantity;
  const savings =
    buyerMode === 'b2b' && offer.b2bPriceYer
      ? (offer.sellingPriceYer - offer.b2bPriceYer) * quantity
      : 0;

  return (
    <>
      <aside className="space-y-4 lg:sticky lg:top-24" dir="rtl">
        {/* البطاقة الرئيسية للشراء */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-900/5 overflow-hidden">
          {/* شريط تبديل تسعير الأفراد / الورش */}
          <div className="bg-[#0A1128] px-4 py-3 flex items-center justify-between gap-2 text-white">
            <span className="text-[11.5px] font-extrabold text-slate-300">
              فئة التسعير:
            </span>
            <div className="flex items-center bg-white/10 p-0.5 rounded-xl">
              <button
                type="button"
                onClick={() => onBuyerModeChange('b2c')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  buyerMode === 'b2c'
                    ? 'bg-[#0057FF] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <User className="w-3 h-3" />
                <span>أفراد</span>
              </button>
              <button
                type="button"
                onClick={() => onBuyerModeChange('b2b')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  buyerMode === 'b2b'
                    ? 'bg-[#FDE047] text-[#0A1128]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Wrench className="w-3 h-3" />
                <span>ورشة (B2B)</span>
              </button>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {/* السعر والتوفير */}
            <div className="space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[28px] sm:text-[31px] font-black text-[#0F172A] tracking-tight leading-none">
                    {unitPrice.toLocaleString()}
                  </span>
                  <span className="text-sm font-extrabold text-slate-500">
                    ر.ي / للطقم
                  </span>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black">
                  متوفر ({offer.availableQty})
                </span>
              </div>

              {savings > 0 ? (
                <p className="text-[11.5px] font-black text-emerald-600">
                  سعر الورشة المعتمد — وفّرت {savings.toLocaleString()} ر.ي عن سعر التجزئة!
                </p>
              ) : (
                <p className="text-[11px] font-bold text-slate-400">
                  شامل ضمان التاجر ({offer.warrantyDays} يوم)
                </p>
              )}
            </div>

            {/* عدّاد الكمية */}
            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/70 flex items-center justify-between gap-3">
              <div>
                <span className="block text-[12px] font-black text-[#0F172A]">
                  الكمية المطلوبة
                </span>
                <span className="text-[10.5px] font-bold text-slate-500">
                  الإجمالي: {totalPrice.toLocaleString()} ر.ي
                </span>
              </div>

              <div className="inline-flex items-center h-10 rounded-xl border border-slate-200 bg-white p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() => onQuantityChange(quantity - 1)}
                  disabled={quantity <= 1}
                  aria-label="إنقاص الكمية"
                  className="w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-700 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4 stroke-[2.5]" />
                </button>
                <span className="w-10 text-center text-[14px] font-black text-[#0F172A]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onQuantityChange(quantity + 1)}
                  disabled={quantity >= offer.availableQty}
                  aria-label="زيادة الكمية"
                  className="w-9 h-9 rounded-lg hover:bg-blue-50 text-[#0057FF] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </div>

            {/* أزرار الشراء الرئيسية */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onAddToCart}
                className="w-full h-12 rounded-2xl bg-[#0057FF] hover:bg-blue-700 text-white text-[14.5px] font-black flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 active:scale-[0.99] transition-all cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>
                  {isCarCompatible ? 'أضف إلى سلة المشتريات' : 'أضف للسلة رغم عدم التطابق'}
                </span>
              </button>

              <button
                type="button"
                onClick={onExpressBuy}
                className="w-full h-12 rounded-2xl bg-gradient-to-l from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-[14.5px] font-black flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 active:scale-[0.99] transition-all cursor-pointer"
              >
                <Zap className="w-5 h-5" />
                <span>شراء فوري الآن</span>
              </button>
            </div>

            {/* أزرار المفضلة والمشاركة وطلب تسعيرة جملة */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={onToggleFavorite}
                className={`h-10 rounded-xl border text-[11.5px] font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isFavorite
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
                <span>المفضلة</span>
              </button>

              <button
                type="button"
                onClick={onRequestRfq}
                className="h-10 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-200 text-slate-700 text-[11.5px] font-black flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-amber-600" />
                <span>تسعير جملة</span>
              </button>

              <button
                type="button"
                onClick={onShare}
                className="h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-[11.5px] font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>مشاركة</span>
              </button>
            </div>

            {/* تفاصيل اللوجستيك والضمان */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5 text-[12px] font-bold text-slate-600">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-500">
                  <Truck className="w-4 h-4 text-[#0057FF]" />
                  تكلفة التوصيل
                </span>
                <span className="font-black text-[#0F172A]">
                  {offer.shippingFeeYer.toLocaleString()} ر.ي
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-500">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  سرعة التجهيز
                </span>
                <span className="font-black text-emerald-700">
                  خلال {offer.preparationTimeHours} ساعة
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-500">
                  <RotateCcw className="w-4 h-4 text-amber-600" />
                  سياسة الاسترجاع
                </span>
                <span className="font-black text-slate-800">
                  {offer.returnPolicyDays} أيام (بختم الأمان)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* بطاقة المتجر البائع */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0A1128] text-[#FDE047] flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-[14px] font-black text-[#0F172A] truncate">
                  {offer.storeName}
                </h3>
                {offer.isStoreVerified && (
                  <BadgeCheck className="w-4 h-4 text-[#0057FF] shrink-0" />
                )}
              </div>
              <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-slate-400" />
                {offer.city}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-slate-50 rounded-2xl p-2.5 border border-slate-100 text-center">
            <div>
              <span className="text-[10px] font-bold text-slate-400 block">
                تقييم المتجر
              </span>
              <span className="text-[13px] font-black text-amber-600 inline-flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {offer.trustScore} / 5
              </span>
            </div>
            <div className="border-r border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 block">
                الضمان الممنوح
              </span>
              <span className="text-[13px] font-black text-emerald-700 inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {offer.warrantyDays} يوم
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* شريط الشراء السفلي العائم للهواتف (< 1024px) */}
      <div
        dir="rtl"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-4 py-3 shadow-[0_-10px_30px_rgba(10,17,40,0.12)] flex items-center justify-between gap-3"
      >
        <div>
          <span className="text-[10.5px] font-bold text-slate-500 block">
            {buyerMode === 'b2b' ? 'سعر الورشة' : 'السعر النهائي'} ({quantity} طقم)
          </span>
          <span className="text-[18px] font-black text-[#0F172A]">
            {totalPrice.toLocaleString()}{' '}
            <span className="text-[11px] font-bold text-slate-500">ر.ي</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onAddToCart}
          className="flex-1 max-w-[220px] h-12 rounded-xl bg-[#0057FF] text-white text-[13.5px] font-black flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 active:scale-[0.98] cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>أضف للسلة</span>
        </button>
      </div>
    </>
  );
};