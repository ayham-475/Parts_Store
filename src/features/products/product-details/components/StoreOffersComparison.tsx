'use client';

import React from 'react';
import Link from 'next/link';
import { Store, ShieldCheck, Truck, CheckCircle2, Star } from 'lucide-react';
import { StoreOffer } from '../types';

interface StoreOffersComparisonProps {
  offers: StoreOffer[];
  selectedOfferId: string;
  onSelectOffer: (offer: StoreOffer) => void;
  isB2B?: boolean;
}

export function StoreOffersComparison({
  offers,
  selectedOfferId,
  onSelectOffer,
  isB2B = false,
}: StoreOffersComparisonProps) {
  if (!offers || offers.length <= 1) return null;

  return (
    <section
      className="bg-white rounded-3xl border border-[#E5DDD0] p-5 sm:p-7 shadow-xs space-y-4"
      dir="rtl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-[#141B29]">
            مقارنة عروض المعارض لنفس الفئة والمواصفات
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            قارن بين السعر والضمان وسرعة التسليم واختر المعرض الأنسب لطلبك
          </p>
        </div>
        <span className="text-xs font-bold text-[#0F766E] bg-[#EEF6F4] px-3 py-1.5 rounded-xl self-start">
          {offers.length} معارض متاحة
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {offers.map((offer) => {
          const isSelected = offer.id === selectedOfferId;
          const displayPrice =
            isB2B && offer.b2bPrice ? offer.b2bPrice : offer.sellingPrice;
          const warrantyYears = Math.max(1, Math.round(offer.warrantyDays / 365));

          return (
            <div
              key={offer.id}
              className={`rounded-2xl border p-4 transition-all flex flex-col justify-between gap-4 ${
                isSelected
                  ? 'border-[#C8922D] bg-[#FDF8EE]/60 ring-2 ring-[#C8922D]/20'
                  : 'border-[#E5DDD0] bg-[#FAF8F5]/50 hover:bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#C8922D]" />
                    <Link
                      href={`/stores/${encodeURIComponent(offer.slug)}`}
                      className="text-sm font-black text-[#141B29] hover:text-[#0F766E]"
                    >
                      {offer.storeName}
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                    <span>{offer.city}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#141B29]">
                      <Star className="w-3.5 h-3.5 text-[#C8922D] fill-[#C8922D]" />
                      {offer.rating.toFixed(1)}
                    </span>
                    <span className="text-[#0F766E] font-bold">
                      ثقة {offer.trustScore}%
                    </span>
                  </div>
                </div>

                <div className="text-left">
                  <p className="text-lg font-black text-[#141B29]">
                    {displayPrice.toLocaleString('en-US')}{' '}
                    <span className="text-xs font-bold text-[#9A6F26]">ر.ي</span>
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    متوفر: {offer.availableQty}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5DDD0]/70">
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#4A5568]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E]" />
                    ضمان {warrantyYears} سنوات
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#C8922D]" />
                    {offer.deliveryLabel}
                  </span>
                </div>

                {isSelected ? (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0F766E]">
                    <CheckCircle2 className="w-4 h-4" />
                    المعرض المختار
                  </span>
                ) : (
                  <Link
                    href={`/products/${encodeURIComponent(offer.inventoryId)}`}
                    onClick={(e) => {
                      if (offer.inventoryId === offers[0]?.inventoryId) {
                        e.preventDefault();
                        onSelectOffer(offer);
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-[#141B29] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors"
                  >
                    عرض هذا الخيار
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
