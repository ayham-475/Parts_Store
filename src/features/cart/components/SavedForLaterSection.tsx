'use client';

import React from 'react';
import { Bookmark, ShoppingCart, Trash2, ShieldCheck } from 'lucide-react';
import { BuyerMode, CartItemUI } from '../types';

interface SavedForLaterSectionProps {
  items: CartItemUI[];
  buyerMode: BuyerMode;
  onMoveToCart: (id: string) => void;
  onRemove: (id: string) => void;
}

export const SavedForLaterSection = ({
  items,
  buyerMode,
  onMoveToCart,
  onRemove,
}: SavedForLaterSectionProps) => {
  if (items.length === 0) return null;

  return (
    <section
      className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-4"
      dir="rtl"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
            <Bookmark className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[14.5px] font-black text-[#0F172A]">
              قطع محفوظة لوقت لاحق ({items.length})
            </h3>
            <p className="text-[11px] font-bold text-slate-400">
              لا تُحتسب ضمن الفاتورة الحالية ويمكنك إعادتها للسلة بضغطة واحدة
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.map((item) => {
          const price =
            buyerMode === 'b2b' && item.b2bUnitPriceYer
              ? item.b2bUnitPriceYer
              : item.currentUnitPriceYer;

          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 flex gap-3 hover:border-blue-200 hover:bg-white transition-all"
            >
              <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-3xl shrink-0">
                {item.imageEmoji}
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                <div>
                  <h4 className="text-[13px] font-black text-[#0F172A] line-clamp-1">
                    {item.nameAr}
                  </h4>
                  <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span className="truncate">{item.vehicle.carName}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-black text-[#0F172A]">
                    {price.toLocaleString()}{' '}
                    <span className="text-[10px] text-slate-500">ر.ي</span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onMoveToCart(item.id)}
                      className="h-8 px-3 rounded-lg bg-[#0A1128] hover:bg-[#0057FF] text-white text-[11px] font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>نقل للسلة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label="حذف من المحفوظات"
                      className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-rose-600 hover:border-rose-200 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};