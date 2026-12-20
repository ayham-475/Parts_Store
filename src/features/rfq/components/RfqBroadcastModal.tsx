'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Package,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CONDITION_OPTIONS,
  IMAGE_TYPE_LABELS,
  RFQ_PART_CATEGORIES,
} from '../types';
import type { useCustomPartRequest } from '../hooks/useRfqWorkspace';

type RfqHookState = ReturnType<typeof useCustomPartRequest>;

export const RfqBroadcastModal = ({ state }: { state: RfqHookState }) => {
  const [copiedCode, setCopiedCode] = useState(false);

  if (!state.isConfirmModalOpen) return null;

  const {
    broadcastResult,
    broadcastError,
    isBroadcasting,
    isWorkshop,
    requesterName,
    vehicleSummaryText,
    vinNumber,
    activeCity,
    deliveryDistrict,
    urgencyLevel,
    allowPartialQuotes,
    items,
    totalUnitsCount,
    photos,
    generalNotes,
  } = state;

  const copyRequestCode = () => {
    if (!broadcastResult) return;
    navigator.clipboard?.writeText(broadcastResult.request_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div
      dir="rtl"
      onClick={() => {
        if (!isBroadcasting && !broadcastResult) state.setIsConfirmModalOpen(false);
      }}
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[740px] max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col"
      >
        {/* ==================== حالة النجاح بعد اعتماد البث ==================== */}
        {broadcastResult ? (
          <div className="p-6 sm:p-8 text-center space-y-5 overflow-y-auto">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                تم بث طلبك لجميع التجار المتخصصين بنجاح
              </h2>
              <p className="text-xs sm:text-sm font-bold text-slate-500 max-w-md mx-auto">
                وصل طلبك الآن إلى المتاجر المعتمدة في {activeCity.name} وبقية المحافظات، وستصلك إشعارات فورية فور وصول أول عرض سعر.
              </p>
            </div>

            <div className="max-w-sm mx-auto p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 block">
                الرقم المرجعي للطلب
              </span>
              <div className="flex items-center justify-center gap-2">
                <span
                  dir="ltr"
                  className="text-xl font-mono font-black text-[#0057FF] tracking-wider"
                >
                  {broadcastResult.request_code}
                </span>
                <button
                  type="button"
                  onClick={copyRequestCode}
                  className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedCode ? (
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
              </div>
              <div className="flex items-center justify-center gap-3 text-[11px] font-bold text-slate-500 pt-1">
                <span>{broadcastResult.items_count} قطع مطلوبة</span>
                <span>•</span>
                <span>{broadcastResult.images_count} صور مرفقة</span>
                <span>•</span>
                <span>
                  صالح لمدة {urgencyLevel === 'urgent' ? '24 ساعة' : '48 ساعة'}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={state.handleResetForm}
                className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#0057FF] hover:bg-blue-700 text-white text-xs sm:text-sm font-black cursor-pointer transition-colors"
              >
                إنشاء طلب قطعة أخرى
              </button>
              <Link
                href="/"
                className="w-full sm:w-auto h-11 px-6 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold inline-flex items-center justify-center"
              >
                العودة للرئيسية
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* ==================== ترويسة نافذة المراجعة ==================== */}
            <div className="bg-[#0A1128] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#FDE047]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>مراجعة نهائية قبل البث الفوري للتجار</span>
                </div>
                <h2 className="text-base sm:text-lg font-black">
                  تأكيد تفاصيل طلب القطعة المخصصة
                </h2>
              </div>

              <button
                type="button"
                disabled={isBroadcasting}
                onClick={() => state.setIsConfirmModalOpen(false)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* ==================== جسم النافذة (كل التفاصيل) ==================== */}
            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
              {/* 1. بطاقات الملخص السريع */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500 inline-flex items-center gap-1">
                      <Car className="w-3.5 h-3.5 text-[#0057FF]" />
                      <span>المركبة المستهدفة</span>
                    </span>
                    <span className="text-[10.5px] font-black px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                      {isWorkshop ? `ورشة: ${requesterName}` : requesterName}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
                    {vehicleSummaryText}
                  </p>
                  <p className="text-[11px] font-mono font-bold text-slate-600">
                    رقم الهيكل (VIN):{' '}
                    <span dir="ltr" className="text-[#0057FF]">
                      {vinNumber.trim() || 'غير مدخل'}
                    </span>
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0057FF]" />
                    <span>نطاق البث والأولوية</span>
                  </span>
                  <p className="text-xs sm:text-sm font-black text-slate-900">
                    {activeCity.name} — {deliveryDistrict}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap text-[11px] font-extrabold">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${
                        urgencyLevel === 'urgent'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-slate-200/70 text-slate-700'
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      {urgencyLevel === 'urgent'
                        ? 'مستعجل (صلاحية 24 ساعة)'
                        : 'عادي (صلاحية 48 ساعة)'}
                    </span>
                    {items.length > 1 && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                        {allowPartialQuotes
                          ? 'يسمح بالعروض الجزئية'
                          : 'عروض كاملة فقط'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. جدول كل القطع المطلوبة */}
              <div className="rounded-2xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-black text-slate-800 inline-flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-[#0057FF]" />
                    <span>قائمة القطع المطلوبة ({items.length} أصناف)</span>
                  </span>
                  <span className="text-[11px] font-black text-slate-500">
                    إجمالي الكمية: {totalUnitsCount} قطعة
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {items.map((item, idx) => {
                    const cat = RFQ_PART_CATEGORIES.find(
                      (c) => c.id === item.categoryId
                    );
                    const cond = CONDITION_OPTIONS.find(
                      (c) => c.id === item.condition
                    );

                    return (
                      <div
                        key={item.id}
                        className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="w-5 h-5 rounded-md bg-slate-900 text-white text-[11px] font-black inline-flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <p className="text-xs sm:text-sm font-black text-slate-900">
                              {item.partName}
                            </p>
                            {item.partNumber.trim() && (
                              <span
                                dir="ltr"
                                className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px] font-bold text-slate-700"
                              >
                                OEM: {item.partNumber.trim()}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 flex-wrap text-[11px] font-bold text-slate-500 pr-7">
                            <span>{cat?.name}</span>
                            <span>•</span>
                            <span className="text-[#0057FF]">
                              {cond?.label}
                            </span>
                          </div>

                          {item.notes.trim() && (
                            <p className="text-[11px] font-semibold text-slate-600 pr-7">
                              ملاحظة: {item.notes.trim()}
                            </p>
                          )}
                        </div>

                        <span className="self-start sm:self-center px-3 py-1 rounded-xl bg-blue-50 border border-blue-100 text-[#0057FF] text-xs font-black shrink-0">
                          الكمية: {item.quantity}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. الصور المرفقة */}
              {photos.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-black text-slate-800 inline-flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-[#0057FF]" />
                    <span>الصور المرفقة للتجار ({photos.length})</span>
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                    {photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50"
                      >
                        <img
                          src={photo.dataUrl}
                          alt={photo.name}
                          className="w-full aspect-square object-cover"
                        />
                        <span className="block px-1.5 py-1 text-[10px] font-bold text-slate-600 text-center truncate bg-white border-t border-slate-100">
                          {IMAGE_TYPE_LABELS[photo.imageType]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. الملاحظات العامة */}
              {generalNotes.trim() && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs">
                  <span className="font-black text-amber-900 block mb-1">
                    ملاحظات عامة للتجار:
                  </span>
                  <p className="font-semibold text-amber-800 leading-relaxed">
                    {generalNotes.trim()}
                  </p>
                </div>
              )}

              {/* تنبيه الخصوصية والأمان */}
              <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-2.5 text-[11.5px] font-bold text-emerald-900">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  بمجرد الاعتماد سيُبث الطلب لجميع التجار المتخصصين بنظام العروض العمياء، ولن يظهر رقم جوالك لأي تاجر إلا بعد اختيارك للعرض الأنسب.
                </span>
              </div>

              {broadcastError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{broadcastError}</span>
                </div>
              )}
            </div>

            {/* ==================== أزرار الإجراء السفلية ==================== */}
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5 shrink-0">
              <button
                type="button"
                disabled={isBroadcasting}
                onClick={() => state.setIsConfirmModalOpen(false)}
                className="w-full sm:w-auto h-11 px-5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Edit3 className="w-4 h-4" />
                <span>تعديل البيانات</span>
              </button>

              <button
                type="button"
                disabled={isBroadcasting}
                onClick={state.handleConfirmBroadcast}
                className="w-full sm:w-auto h-11 px-7 rounded-xl bg-[#0057FF] hover:bg-blue-700 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 cursor-pointer transition-all active:scale-[0.99] disabled:opacity-60"
              >
                {isBroadcasting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري بث الطلب لجميع التجار...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>اعتماد البث لجميع التجار</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};