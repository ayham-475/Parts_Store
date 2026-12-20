'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  Camera,
  Car,
  Check,
  Clock,
  Copy,
  Flame,
  Loader2,
  Lock,
  MapPin,
  Package,
  Tag,
  Trash2,
  User,
  Wrench,
  X,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import {
  CATEGORY_NAMES_MAP,
  CITY_NAMES_MAP,
  IMAGE_TYPE_AR,
  PART_CONDITION_OPTIONS,
  QUALITY_GRADE_OPTIONS,
  REQUESTED_CONDITION_LABELS,
} from '../types';
import type { useSellerRfqConsole } from '../hooks/useSellerRfqConsole';
import { SellerIgnoreRfqModal } from './SellerIgnoreRfqModal';
import { SellerPricingModal } from './SellerPricingModal';

type ConsoleState = ReturnType<typeof useSellerRfqConsole>;

function formatTimeLeft(expiresAt: string): string {
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 0) return 'منتهي';
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  if (hours >= 24) return `متبقي ${Math.floor(hours / 24)} يوم و ${hours % 24} س`;
  if (hours > 0) return `متبقي ${hours} س و ${mins} د`;
  return `متبقي ${mins} دقيقة`;
}

export const SellerQuoteStudio = ({ c }: { c: ConsoleState }) => {
  const rfq = c.selectedRfq;
  const [copiedVin, setCopiedVin] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  if (!rfq) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center space-y-2.5 shadow-2xs">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <Package className="w-7 h-7" />
        </div>
        <h3 className="text-base font-black text-slate-900">
          اختر طلباً من القائمة لعرض تفاصيله
        </h3>
        <p className="text-xs font-bold text-slate-500">
          ستظهر هنا جميع مواصفات القطع والصور المرفقة من العميل مع خيار التسعير أو الإهمال.
        </p>
      </div>
    );
  }

  const { request, items, images, myQuote, isExpired, isWorkshopRequest } = rfq;
  const cityName = request.city_id
    ? CITY_NAMES_MAP[request.city_id] || `مدينة #${request.city_id}`
    : 'غير محددة';
  const canTakeAction =
    !myQuote &&
    !isExpired &&
    request.status !== 'cancelled' &&
    request.status !== 'awarded';

  const handleCopyVin = () => {
    if (!request.vin_number) return;
    navigator.clipboard?.writeText(request.vin_number);
    setCopiedVin(true);
    setTimeout(() => setCopiedVin(false), 1800);
  };

  return (
    <div className="space-y-4" dir="rtl">
      {/* ================= بطاقة تفاصيل طلب العميل فقط ================= */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        {/* 1. ترويسة الطلب */}
        <div className="bg-[#0A1128] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                dir="ltr"
                className="font-mono text-base font-black text-[#FDE047] tracking-wide"
              >
                {request.request_code}
              </span>

              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-black ${
                  isWorkshopRequest
                    ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                    : 'bg-white/10 text-slate-200'
                }`}
              >
                {isWorkshopRequest ? (
                  <>
                    <Wrench className="w-3 h-3" /> طلب ورشة معتمدة (B2B)
                  </>
                ) : (
                  <>
                    <User className="w-3 h-3" /> عميل فردي (B2C)
                  </>
                )}
              </span>

              {request.urgency_level === 'urgent' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-rose-500 text-white text-[11px] font-black">
                  <Flame className="w-3 h-3" /> مستعجل
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 flex-wrap text-xs font-bold text-slate-300">
              <span className="inline-flex items-center gap-1">
                <Car className="w-3.5 h-3.5 text-sky-400" />
                {request.vehicle_summary_text || 'مركبة غير محددة'}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                {cityName}
                {request.delivery_district ? ` — ${request.delivery_district}` : ''}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 text-xs font-black text-white">
              <Clock className="w-3.5 h-3.5 text-[#FDE047]" />
              <span>{formatTimeLeft(request.expires_at)}</span>
            </span>
            <span className="text-[11px] font-bold text-slate-400">
              العروض السرية الواردة: {rfq.totalQuotesCount} عرض
            </span>
          </div>
        </div>

        {/* 2. جسم التفاصيل القادمة من العميل */}
        <div className="p-5 space-y-5">
          {/* شريط رقم الهيكل VIN وسياسة التجزئة */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs font-black text-slate-600">
                رقم الهيكل (VIN):
              </span>
              {request.vin_number ? (
                <>
                  <span
                    dir="ltr"
                    className="font-mono text-sm font-black text-[#0057FF] tracking-widest bg-white px-3 py-1 rounded-lg border border-blue-200"
                  >
                    {request.vin_number}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyVin}
                    className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedVin ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ</span>
                      </>
                    )}
                  </button>
                </>
              ) : (
                <span className="text-xs font-bold text-slate-400">
                  غير مدخل من العميل
                </span>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {request.allow_partial_quotes
                  ? 'يقبل التسعير الجزئي للقطع المتوفرة لديك'
                  : 'يشترط تسعير جميع القطع معاً'}
              </span>
            </div>
          </div>

          {/* قائمة القطع المطلوبة من العميل */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-black text-slate-500 flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#0057FF]" />
              <span>القطع المطلوبة من العميل ({items.length} أصناف)</span>
            </h3>

            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden">
              {items.map((item, idx) => {
                const catName = item.category_id
                  ? CATEGORY_NAMES_MAP[Number(item.category_id)]
                  : null;

                return (
                  <div
                    key={item.id}
                    className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="w-5 h-5 rounded-md bg-slate-900 text-white text-[11px] font-black inline-flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <h4 className="text-sm font-black text-slate-900">
                          {item.requested_part_name}
                        </h4>
                        {item.requested_part_number && (
                          <span
                            dir="ltr"
                            className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px] font-bold text-slate-700"
                          >
                            OEM: {item.requested_part_number}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap text-[11.5px] font-bold text-slate-500 pr-7">
                        {catName && (
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {catName}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0057FF]">
                          {REQUESTED_CONDITION_LABELS[
                            item.requested_condition
                          ] || item.requested_condition}
                        </span>
                      </div>

                      {item.customer_notes && (
                        <p className="text-xs font-semibold text-amber-800 bg-amber-50/70 border border-amber-200/60 px-3 py-1.5 rounded-xl mr-7">
                          ملاحظة العميل: {item.customer_notes}
                        </p>
                      )}
                    </div>

                    <span className="self-start sm:self-center px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-900 text-xs font-black whitespace-nowrap shrink-0">
                      الكمية: {item.requested_qty}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* الملاحظات العامة للعميل */}
          {request.notes && (
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs">
              <span className="font-black text-amber-950 block mb-1">
                ملاحظات عامة من العميل:
              </span>
              <p className="font-bold text-amber-900 leading-relaxed">
                {request.notes}
              </p>
            </div>
          )}

          {/* الصور المرفقة من العميل */}
          {images.length > 0 && (
            <div className="space-y-2.5">
              <span className="text-xs font-black text-slate-700 inline-flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-[#0057FF]" />
                <span>الصور المرفقة من العميل ({images.length}) — اضغط للتكبير</span>
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                {images.map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setLightboxUrl(img.image_url)}
                    className="group relative aspect-square rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 cursor-pointer"
                  >
                    <img
                      src={img.image_url}
                      alt={IMAGE_TYPE_AR[img.image_type] || 'صورة الطلب'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute inset-0 bg-slate-900/35 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <ZoomIn className="w-5 h-5 text-white" />
                    </span>
                    <span className="absolute bottom-0 inset-x-0 bg-slate-900/70 text-white text-[10px] font-bold py-0.5 text-center truncate px-1">
                      {IMAGE_TYPE_AR[img.image_type] || 'صورة'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 3. شريط القرار السفلي (زر عدم الاهتمام + زر تسعير القطعة) */}
        {canTakeAction && (
          <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => c.setIsIgnoreModalOpen(true)}
              className="w-full sm:w-auto h-11.5 px-6 rounded-2xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              <span>عدم الاهتمام (إهمال الطلب)</span>
            </button>

            <button
              type="button"
              onClick={() => c.setIsPricingModalOpen(true)}
              className="w-full sm:w-auto h-11.5 px-8 rounded-2xl bg-[#0057FF] hover:bg-blue-700 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Tag className="w-4 h-4" />
              <span>تسعير القطعة الآن</span>
            </button>
          </div>
        )}
      </div>

      {/* ================= حالة العرض المُرسل مسبقاً ================= */}
      {myQuote && (
        <div className="bg-white rounded-3xl border border-emerald-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-4 bg-emerald-50/80 border-b border-emerald-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <BadgeCheck className="w-5 h-5" />
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-black text-emerald-950">
                    تم إرسال عرضك للعميل بنجاح
                  </h3>
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-black bg-white px-2.5 py-0.5 rounded-lg border border-emerald-200 text-emerald-800"
                  >
                    {myQuote.quote_number}
                  </span>
                </div>
                <p className="text-xs font-bold text-emerald-700 mt-0.5">
                  {myQuote.status === 'awarded' ||
                  myQuote.status === 'partially_awarded'
                    ? 'تمت ترسية عرضك على هذا الطلب وتحويله لإدارة الطلبات.'
                    : 'عرضك قيد المقارنة لدى العميل حالياً وبسرية تامة.'}
                </p>
              </div>
            </div>

            {myQuote.status === 'submitted' && (
              <button
                type="button"
                disabled={c.isWithdrawing}
                onClick={c.handleWithdrawMyQuote}
                className="h-9.5 px-4 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {c.isWithdrawing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>سحب العرض</span>
              </button>
            )}
          </div>

          <div className="p-5 space-y-3">
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden">
              {myQuote.items.map((qi) => (
                <div
                  key={qi.id}
                  className="p-3.5 flex items-center justify-between gap-3 bg-white text-xs"
                >
                  <div>
                    <p className="font-black text-slate-900">
                      {qi.offered_part_name} × {qi.offered_qty}
                    </p>
                    <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                      {QUALITY_GRADE_OPTIONS.find(
                        (o) => o.value === qi.quality_grade
                      )?.label || qi.quality_grade}{' '}
                      •{' '}
                      {PART_CONDITION_OPTIONS.find(
                        (o) => o.value === qi.part_condition
                      )?.label || qi.part_condition}{' '}
                      • ضمان {qi.warranty_days} يوم
                    </p>
                  </div>
                  <strong className="text-sm font-black text-emerald-700 whitespace-nowrap">
                    {(qi.unit_price_yer * qi.offered_qty).toLocaleString()} ر.ي
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= حالة الطلب المغلق أو المنتهي ================= */}
      {!myQuote && !canTakeAction && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 text-center space-y-1.5">
          <AlertCircle className="w-7 h-7 text-slate-400 mx-auto" />
          <p className="text-sm font-black text-slate-800">
            هذا الطلب مغلق ولا يقبل عروضاً جديدة
          </p>
          <p className="text-xs font-bold text-slate-500">
            {isExpired
              ? 'انتهت المهلة الزمنية المحددة للطلب.'
              : 'تم إغلاق أو ترسية هذا الطلب بالفعل.'}
          </p>
        </div>
      )}

      {/* ================= النوافذ المنبثقة ================= */}
      <SellerIgnoreRfqModal c={c} />
      <SellerPricingModal c={c} />

      {/* عارض الصور المكبّر */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-[70] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="معاينة الصورة"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};