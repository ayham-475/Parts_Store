'use client';

import React, { useState } from 'react';
import { Heart, Share2, Star, Minus, Plus, Truck, ShieldCheck } from 'lucide-react';
import { ProductDetails } from '../types';
import LiveFitmentWidget from './LiveFitmentWidget';

interface ProductInfoCardProps {
  product: ProductDetails;
}

export default function ProductInfoCard({ product }: ProductInfoCardProps) {
  const [quantity, setQuantity] = useState(1);
  const isCompatible = true; // يفترض أن هذه القيمة تأتي من Zustand Store
  const activeVehicle = "تويوتا كامري 2018 - 2.5L";

  return (
    <div dir="rtl" className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col h-full">
      
      {/* الترويسة: العنوان، المشاركة، التفضيل */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex flex-col text-right">
          <h1 className="text-[26px] md:text-[30px] font-black text-[#0F172A] leading-tight">
            {product.name}
          </h1>
          <h2 className="text-[15px] font-bold text-slate-500 mt-1" dir="ltr">
            {product.compatibility}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button className="w-10 h-10 rounded-full bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 border border-slate-100 hover:border-red-200 flex items-center justify-center transition-all group">
            <Heart className="w-5 h-5 group-active:scale-95" />
          </button>
          <button className="w-10 h-10 rounded-full bg-slate-50 hover:bg-sky-50 text-slate-400 hover:text-sky-500 border border-slate-100 hover:border-sky-200 flex items-center justify-center transition-all group">
            <Share2 className="w-5 h-5 group-active:scale-95" />
          </button>
        </div>
      </div>

      {/* التقييم */}
      <div className="flex items-center justify-end gap-2 mb-6">
        <span className="text-[13px] font-semibold text-slate-500">({product.reviewsCount} تقييم)</span>
        <div className="flex items-center text-[#FBBF24]">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} />
          ))}
        </div>
      </div>

      {/* مربع السعر والخصم */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-emerald-600">
          <Truck className="w-5 h-5" />
          <span className="text-[14px] font-bold">شحن مجاني بصنعاء</span>
        </div>

        <div className="flex items-center gap-3">
          {product.discountPercentage && product.originalPrice && (
            <>
              <span className="px-2 py-1 rounded bg-red-500 text-white text-[12px] font-black leading-none">
                خصم {product.discountPercentage}%
              </span>
              <span className="text-[15px] font-bold text-slate-400 line-through" dir="ltr">
                {product.originalPrice.toLocaleString()} YER
              </span>
            </>
          )}
          <span className="text-[32px] font-black text-[#0F172A]" dir="ltr">
            {product.price.toLocaleString()} <span className="text-[14px]">YER</span>
          </span>
        </div>
      </div>

      {/* بيانات القطعة (الماركة والرقم) */}
      <div className="flex items-center justify-between text-[14px] font-bold border-b border-slate-100 pb-5 mb-5">
        <div className="flex items-center gap-2">
          <span className="text-slate-500">الماركة:</span>
          <span className="text-[#0F172A] font-black">{product.brand}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-slate-500">رقم القطعة:</span>
            <span className="text-[#0F172A] font-black" dir="ltr">{product.partNumber}</span>
          </div>
          {product.inStock && (
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[12px] font-black flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              متوفر في المخزون
            </span>
          )}
        </div>
      </div>

      {/* وحدة التوافق الذكي (الإضافة الحصرية) */}
      <LiveFitmentWidget isCompatible={isCompatible} vehicleName={activeVehicle} />

      <div   className="mt-auto pt-8">
        {/* أزرار الإضافة والشراء */}
        <div  className="flex items-center gap-3">
          {/* محدد الكمية */}
         

          <button className="flex-1 h-[52px] rounded-xl bg-[#051C2C] hover:bg-[#0A2E46] text-white font-black text-[15px] flex items-center justify-center shadow-lg shadow-[#051C2C]/20 transition-all active:scale-[0.98]">
                                            اطلب الآن 


          </button>
          
          <button className="flex-1 h-[52px] rounded-xl bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] hover:from-[#F59E0B] hover:to-[#D97706] text-[#0F172A] font-black text-[15px] flex items-center justify-center shadow-lg shadow-amber-500/20 transition-all active:scale-[0.98]">
                        إضافة إلى السلة

          </button>
        </div>
      </div>

    </div>
  );
}