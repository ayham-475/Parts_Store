'use client';

import React from 'react';
import Link from 'next/link';
import {
  ShoppingCart,
  ShieldCheck,
  Zap,
  Wrench,
  User,
  ArrowRight,
  Check,
  Truck,
  CreditCard,
} from 'lucide-react';
import { BuyerMode, CartType } from '../types';

interface CartHeaderHeroProps {
  activeItemsCount: number;
  storesCount: number;
  cartType: CartType;
  onCartTypeChange: (type: CartType) => void;
  buyerMode: BuyerMode;
  onBuyerModeChange: (mode: BuyerMode) => void;
}

const CHECKOUT_STEPS = [
  { id: 1, label: 'مراجعة السلة', icon: ShoppingCart, status: 'active' },
  { id: 2, label: 'العنوان والتوصيل', icon: Truck, status: 'upcoming' },
  { id: 3, label: 'الحجز والدفع الآمن', icon: CreditCard, status: 'upcoming' },
];

export const  CartHeaderHero = ({
  activeItemsCount,
  storesCount,
  cartType,
  onCartTypeChange,
  buyerMode,
  onBuyerModeChange,
}: CartHeaderHeroProps) => {
  return (
    <div
      className="bg-gradient-to-l from-[#0A1128] via-[#0D1B3E] to-[#051C2C] text-white rounded-3xl p-4 sm:p-6 shadow-xl shadow-slate-900/10 border border-white/10 relative overflow-hidden"
      dir="rtl"
    >
      {/* لمسة ضوئية خلفية ناعمة */}
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-[#0057FF]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-16 w-56 h-56 bg-[#FDE047]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-5">
        {/* الصف العلوي: العنوان + أزرار التبديل التفاعلية للمعاينة */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FDE047] to-[#F59E0B] text-[#0A1128] flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
              <ShoppingCart className="w-6 h-6 stroke-[2.5]" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-[19px] sm:text-[23px] font-black tracking-tight leading-tight">
                  سلة المشتريات الذكية
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[#FDE047] text-[11px] font-black">
                  {activeItemsCount} قطع • {storesCount} معارض
                </span>
              </div>
              <p className="text-[11.5px] sm:text-[12.5px] font-bold text-slate-300 mt-1 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  كل قطعة مفحوصة الأبعاد ومضمونة مع جدولة التوصيل والتركيب حسب المعرض
                </span>
              </p>
            </div>
          </div>

          {/* أدوات التحكم التفاعلية (نوع السلة + تبديل فرد/ورشة للمعاينة) */}
          <div className="flex flex-wrap items-center gap-2">
            {/* تبديل السلة الاعتيادية vs الشراء الفوري */}
            <div className="flex items-center bg-white/10 p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => onCartTypeChange('standard')}
                className={`px-3 py-1.5 rounded-lg text-[11.5px] font-black transition-all cursor-pointer ${
                  cartType === 'standard'
                    ? 'bg-white text-[#0A1128] shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                السلة الدائمة
              </button>
              <button
                type="button"
                onClick={() => onCartTypeChange('express_checkout')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11.5px] font-black transition-all cursor-pointer ${
                  cartType === 'express_checkout'
                    ? 'bg-[#F97316] text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>الشراء الفوري</span>
              </button>
            </div>

            {/* تبديل وضع التسعير (أفراد B2C vs ورش B2B) */}
            <div className="flex items-center bg-white/10 p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => onBuyerModeChange('b2c')}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  buyerMode === 'b2c'
                    ? 'bg-[#0057FF] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>أفراد</span>
              </button>
              <button
                type="button"
                onClick={() => onBuyerModeChange('b2b')}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  buyerMode === 'b2b'
                    ? 'bg-[#FDE047] text-[#0A1128]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>ورشة (B2B)</span>
              </button>
            </div>
          </div>
        </div>

        {/* الصف السفلي: مسار إتمام الطلب المتجاوب + رابط متابعة التسوق */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto [&::-webkit-scrollbar]:hidden">
            {CHECKOUT_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = step.status === 'active';
              return (
                <React.Fragment key={step.id}>
                  <div
                    className={`flex items-center gap-2 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${
                        isActive
                          ? 'bg-[#0057FF] text-white ring-4 ring-blue-500/25'
                          : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      {isActive ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step.id}
                    </div>
                    <Icon className="w-3.5 h-3.5 hidden sm:block opacity-80" />
                    <span className="text-[11.5px] sm:text-[12.5px] font-black">
                      {step.label}
                    </span>
                  </div>
                  {idx < CHECKOUT_STEPS.length - 1 && (
                    <div className="w-6 sm:w-10 h-px bg-white/15 shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[12px] font-black text-[#FDE047] hover:text-yellow-300 transition-colors self-end sm:self-auto"
          >
            <ArrowRight className="w-4 h-4" />
            <span>متابعة التسوق وإضافة قطع</span>
          </Link>
        </div>
      </div>
    </div>
  );
};