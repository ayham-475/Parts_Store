'use client';

import React from 'react';
import {
  Plus,
  Minus,
  Trash2,
  Bookmark,
  Car,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  FileText,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { BuyerMode, CartItemUI, QualityGrade } from '../types';

interface CartItemCardProps {
  item: CartItemUI;
  buyerMode: BuyerMode;
  onToggleSelect: (id: string) => void;
  onUpdateQty: (id: string, nextQty: number) => void;
  onSaveForLater: (id: string) => void;
  onRemove: (id: string) => void;
}

const QUALITY_BADGES: Record<QualityGrade, { label: string; classes: string }> = {
  OES_Genuine: {
    label: 'فاخر درجة أولى',
    classes: 'bg-amber-50 text-[#9A6F26] border-amber-200',
  },
  OEM: {
    label: 'تصميم معتمد',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  Premium_Aftermarket: {
    label: 'جودة ممتازة',
    classes: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  Standard_Aftermarket: {
    label: 'اقتصادي عملي',
    classes: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

export const CartItemCard =React.memo (({
  item,
  buyerMode,
  onToggleSelect,
  onUpdateQty,
  onSaveForLater,
  onRemove,
}: CartItemCardProps) => {
  const activeUnitPrice =
    buyerMode === 'b2b' && item.b2bUnitPriceYer
      ? item.b2bUnitPriceYer
      : item.currentUnitPriceYer;

  const lineTotal = activeUnitPrice * item.quantity;
  const priceDiff = item.currentUnitPriceYer - item.addedUnitPriceYer;
  const isPriceDropped = priceDiff < 0;
  const isPriceIncreased = priceDiff > 0;

  const needsMoreForVehicle =
    item.requiredQtyPerVehicle !== undefined &&
    item.requiredQtyPerVehicle > 1 &&
    item.quantity < item.requiredQtyPerVehicle;

  const isLowStock = item.maxAvailableQty <= 4;
  const qualityBadge = QUALITY_BADGES[item.qualityGrade];

  return (
    <div
      className={`p-3.5 sm:p-5 transition-all duration-200 ${
        item.isSelected ? 'bg-white' : 'bg-slate-50/70 opacity-75'
      }`}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        {/* خانة التحديد الانتقائي (is_selected) */}
        <label className="pt-1 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={item.isSelected}
            onChange={() => onToggleSelect(item.id)}
            aria-label={`تحديد ${item.nameAr}`}
            className="w-5 h-5 rounded-md border-slate-300 text-[#0057FF] focus:ring-[#0057FF] cursor-pointer"
          />
        </label>

        {/* صورة / أيقونة القطعة */}
        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200/80 flex items-center justify-center text-4xl sm:text-5xl shrink-0 shadow-2xs">
          {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.nameAr}
            loading="lazy"
            className="w-full h-full object-contain p-1.5 rounded-2xl"
          />
        ) : (
          <span>{item.imageEmoji}</span>
        )}
                  {item.sourceType === 'rfq_quote_item' && (
            <span className="absolute -bottom-2 inset-x-1 text-center py-0.5 rounded-md bg-[#0A1128] text-[#FDE047] text-[9px] font-black shadow">
              عرض تسعير
            </span>
          )}
        </div>

        {/* المحتوى التفصيلي للقطعة */}
        <div className="flex-1 min-w-0 space-y-2.5">
          {/* السطر الأول: الاسم + الشارات التجارية + السعر على الحاسوب */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 text-[10.5px] font-black">
                  {item.manufacturerName}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md border text-[10.5px] font-black ${qualityBadge.classes}`}
                >
                  {qualityBadge.label}
                </span>
                {item.sourceType === 'rfq_quote_item' && item.rfqCode && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10.5px] font-black">
                    <FileText className="w-3 h-3" />
                    {item.rfqCode}
                  </span>
                )}
                {item.warrantyDays > 0 && (
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-emerald-700">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    ضمان {item.warrantyDays} يوم
                  </span>
                )}
              </div>

              <h3 className="text-[14px] sm:text-[15.5px] font-black text-[#0F172A] leading-snug">
                {item.nameAr}
              </h3>

              <p className="text-[11px] font-bold text-slate-400 font-mono" dir="ltr">
                OEM: <strong className="text-slate-600">{item.oemNumber}</strong> • SKU: {item.sku}
              </p>
            </div>

            {/* كتلة السعر (تظهر بوضوح في اليسار على الديسكتوب) */}
            <div className="sm:text-left shrink-0 flex sm:flex-col items-baseline sm:items-end justify-between gap-1 pt-1 sm:pt-0">
              <div className="flex items-baseline gap-1">
                <span className="text-[18px] sm:text-[20px] font-black text-[#0F172A] tracking-tight">
                  {lineTotal.toLocaleString()}
                </span>
                <span className="text-[11px] font-extrabold text-slate-500">ر.ي</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 justify-end">
                {buyerMode === 'b2b' && item.b2bUnitPriceYer && (
                  <span className="text-[11px] font-bold text-slate-400 line-through">
                    {(item.currentUnitPriceYer * item.quantity).toLocaleString()} ر.ي
                  </span>
                )}
                {item.quantity > 1 && (
                  <span className="text-[10.5px] font-bold text-slate-400">
                    ({activeUnitPrice.toLocaleString()} ر.ي / قطعة)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* شارة المركبة المتوافقة (Multi-Car Fitment Pill) */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-emerald-900 text-[11.5px] font-extrabold">
              <Car className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{item.vehicle.carName}</span>
              <span className="text-emerald-400">•</span>
              <span className="text-emerald-700 font-bold">{item.vehicle.engine}</span>
              {item.vehicle.positionCriteria && (
                <>
                  <span className="hidden sm:inline text-emerald-400">•</span>
                  <span className="hidden sm:inline text-[11px] text-emerald-700">
                    {item.vehicle.positionCriteria}
                  </span>
                </>
              )}
            </div>

            {/* تنبيهات تغيّر السعر منذ الإضافة للسلة */}
            {isPriceDropped && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-[10.5px] font-black shadow-2xs">
                <TrendingDown className="w-3.5 h-3.5" />
                انخفض السعر! وفّرت {Math.abs(priceDiff).toLocaleString()} ر.ي
              </span>
            )}
            {isPriceIncreased && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900 border border-amber-300 text-[10.5px] font-black">
                <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
                تغيّر السعر (+{priceDiff.toLocaleString()} ر.ي عن وقت الإضافة)
              </span>
            )}
          </div>

          {/* التنبيه الهندسي الذكي للكمية المطلوبة للمركبة (required_qty_per_vehicle) */}
          {needsMoreForVehicle && (
            <div className="bg-blue-50/80 border border-blue-200 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
              <div className="flex items-center gap-2 text-blue-900 font-bold">
                <Sparkles className="w-4 h-4 text-[#0057FF] shrink-0" />
                <span>
                  تحتاج مركبتك{' '}
                  <strong className="font-black">
                    {item.requiredQtyPerVehicle} قطع
                  </strong>{' '}
                  كطقم كامل (الكمية الحالية {item.quantity}).
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateQty(
                    item.id,
                    Math.min(item.requiredQtyPerVehicle!, item.maxAvailableQty)
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-[#0057FF] hover:bg-blue-700 text-white text-[11px] font-black transition-colors cursor-pointer"
              >
                إكمال الطقم ({Math.min(item.requiredQtyPerVehicle!, item.maxAvailableQty)})
              </button>
            </div>
          )}

          {/* الصف السفلي: عدّاد الكمية + تنبيه الندرة + أزرار الحفظ والحذف */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-3 flex-wrap">
              {/* عدّاد الكمية التفاعلي */}
              <div className="inline-flex items-center h-9 rounded-xl border border-slate-200 bg-slate-50 p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  aria-label="إنقاص الكمية"
                  className="w-8 h-8 rounded-lg bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>

                <span className="w-10 text-center text-[13.5px] font-black text-[#0F172A]">
                  {item.quantity}
                </span>

                <button
                  type="button"
                  onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                  disabled={item.quantity >= item.maxAvailableQty}
                  aria-label="زيادة الكمية"
                  className="w-8 h-8 rounded-lg bg-white hover:bg-blue-50 text-[#0057FF] flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </div>

              {isLowStock && (
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  متبقي {item.maxAvailableQty} قطع فقط في المستودع!
                </span>
              )}
            </div>

            {/* إجراءات القطعة */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSaveForLater(item.id)}
                className="h-8 px-3 rounded-lg text-[11.5px] font-extrabold text-slate-600 hover:text-[#0057FF] hover:bg-blue-50 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>حفظ للاحقاً</span>
              </button>

              <span className="w-px h-4 bg-slate-200" />

              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="h-8 px-2.5 rounded-lg text-[11.5px] font-extrabold text-slate-500 hover:text-rose-600 hover:bg-rose-50 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">حذف</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});