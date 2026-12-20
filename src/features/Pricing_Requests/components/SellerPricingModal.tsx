'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Calculator,
  Camera,
  CheckCircle2,
  ImagePlus,
  Layers,
  Loader2,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import {
  CATEGORY_NAMES_MAP,
  DELIVERY_METHOD_OPTIONS,
  PART_CONDITION_OPTIONS,
  QUALITY_GRADE_OPTIONS,
  QuoteDeliveryMethod,
  QuotePartCondition,
  QuoteQualityGrade,
  REQUESTED_CONDITION_LABELS,
} from '../types';
import type { useSellerRfqConsole } from '../hooks/useSellerRfqConsole';

type ConsoleState = ReturnType<typeof useSellerRfqConsole>;

export const SellerPricingModal = ({ c }: { c: ConsoleState }) => {
  const rfq = c.selectedRfq;
  const [invPickerForItemId, setInvPickerForItemId] = useState<
    string | number | null
  >(null);
  const [invSearch, setInvSearch] = useState('');

  if (!c.isPricingModalOpen || !rfq) return null;

  const { request, items, isWorkshopRequest } = rfq;

  const filteredInventory = c.inventoryList.filter((inv) => {
    if (!invSearch.trim()) return true;
    const q = invSearch.trim().toLowerCase();
    return (
      inv.nameAr.toLowerCase().includes(q) ||
      inv.oemNumber.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* ================= 1. القائمة المنبثقة لإدخال بيانات التسعير ================= */}
      <div
        dir="rtl"
        onClick={() => !c.isSubmittingQuote && c.setIsPricingModalOpen(false)}
        className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[820px] max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col"
        >
          {/* الترويسة */}
          <div className="bg-[#0A1128] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#FDE047]">
                  <Layers className="w-3.5 h-3.5" />
                  <span>تسعير طلب رقم {request.request_code}</span>
                </span>
                {isWorkshopRequest && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300 text-[10px] font-black">
                    ورشة B2B — يُنصح بسعر الجملة
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-black truncate">
                {request.vehicle_summary_text || 'إدخال بيانات عرض السعر'}
              </h2>
            </div>

            <button
              type="button"
              disabled={c.isSubmittingQuote}
              onClick={() => c.setIsPricingModalOpen(false)}
              aria-label="إغلاق"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* محتوى النموذج القابل للتمرير */}
          <div className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1">
            {c.formErrors.global && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-black text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{c.formErrors.global}</span>
              </div>
            )}

            {/* بطاقات تسعير كل قطعة */}
            <div className="space-y-4">
              {items.map((reqItem, idx) => {
                const draft = c.itemDrafts.find(
                  (d) => String(d.requestItemId) === String(reqItem.id)
                );
                if (!draft) return null;

                const needsRealPhotos =
                  draft.partCondition === 'used_salvage' ||
                  draft.partCondition === 'remanufactured';
                const catName = reqItem.category_id
                  ? CATEGORY_NAMES_MAP[Number(reqItem.category_id)]
                  : null;
                const unitPriceNum = Number(draft.unitPriceYer || 0);
                const lineTotal =
                  Number.isFinite(unitPriceNum) && unitPriceNum > 0
                    ? unitPriceNum * draft.offeredQty
                    : 0;

                return (
                  <div
                    key={reqItem.id}
                    className={`rounded-2xl border overflow-hidden transition-all ${
                      draft.included
                        ? 'border-slate-200 bg-white'
                        : 'border-slate-200/70 bg-slate-50/70 opacity-60'
                    }`}
                  >
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        {request.allow_partial_quotes && (
                          <input
                            type="checkbox"
                            checked={draft.included}
                            onChange={(e) =>
                              c.updateItemDraft(reqItem.id, {
                                included: e.target.checked,
                              })
                            }
                            className="mt-1 w-4 h-4 rounded text-[#0057FF] cursor-pointer"
                          />
                        )}
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="w-5 h-5 rounded-md bg-slate-900 text-white text-[11px] font-black inline-flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <h4 className="text-sm font-black text-slate-900">
                              {reqItem.requested_part_name}
                            </h4>
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0057FF] text-[11px] font-black">
                              الكمية: {reqItem.requested_qty}
                            </span>
                            {catName && (
                              <span className="text-[10.5px] font-bold text-slate-500">
                                ({catName})
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                            حالة العميل المطلوبة:{' '}
                            {REQUESTED_CONDITION_LABELS[
                              reqItem.requested_condition
                            ] || reqItem.requested_condition}
                          </p>
                        </div>
                      </div>

                      {draft.included && c.inventoryList.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setInvSearch('');
                            setInvPickerForItemId(
                              invPickerForItemId === reqItem.id
                                ? null
                                : reqItem.id
                            );
                          }}
                          className="h-8 px-3 rounded-xl bg-blue-50 hover:bg-[#0057FF] text-[#0057FF] hover:text-white border border-blue-200 text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>سحب من مخزوني</span>
                        </button>
                      )}
                    </div>

                    {/* قائمة السحب من المخزون */}
                    {draft.included && invPickerForItemId === reqItem.id && (
                      <div className="p-3 bg-blue-50/40 border-b border-blue-100 space-y-2">
                        <div className="relative">
                          <input
                            type="text"
                            value={invSearch}
                            onChange={(e) => setInvSearch(e.target.value)}
                            placeholder="ابحث داخل مخزونك بالاسم أو رقم القطعة..."
                            className="w-full h-9 pr-8 pl-3 rounded-xl bg-white border border-blue-200 text-xs font-bold outline-none focus:border-[#0057FF]"
                          />
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5" />
                        </div>
                        <div className="max-h-36 overflow-y-auto space-y-1.5">
                          {filteredInventory.slice(0, 6).map((inv) => (
                            <button
                              key={inv.id}
                              type="button"
                              onClick={() => {
                                c.applyInventoryToDraft(reqItem.id, inv);
                                setInvPickerForItemId(null);
                              }}
                              className="w-full p-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 flex items-center justify-between gap-2 text-right cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-black text-slate-900 truncate">
                                  {inv.nameAr}
                                </p>
                                <p className="text-[10.5px] font-bold text-slate-500">
                                  متاح: {inv.availableQty} • {inv.oemNumber || '—'}
                                </p>
                              </div>
                              <span className="text-xs font-black text-emerald-700 whitespace-nowrap">
                                {(isWorkshopRequest && inv.b2bPriceYer
                                  ? inv.b2bPriceYer
                                  : inv.sellingPriceYer
                                ).toLocaleString()}{' '}
                                ر.ي
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* حقول التسعير */}
                    {draft.included && (
                      <div className="p-4 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-5">
                            <label className="text-[11px] font-bold text-slate-600 block mb-1">
                              اسم القطعة المعروضة *
                            </label>
                            <input
                              type="text"
                              value={draft.offeredPartName}
                              onChange={(e) =>
                                c.updateItemDraft(reqItem.id, {
                                  offeredPartName: e.target.value,
                                })
                              }
                              className={`w-full h-10 px-3 rounded-xl border bg-slate-50/70 focus:bg-white outline-none text-xs font-bold ${
                                c.formErrors[`name_${reqItem.id}`]
                                  ? 'border-rose-400'
                                  : 'border-slate-200 focus:border-[#0057FF]'
                              }`}
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="text-[11px] font-bold text-slate-600 block mb-1">
                              رقم القطعة OEM
                            </label>
                            <input
                              type="text"
                              dir="ltr"
                              value={draft.oemNumber}
                              onChange={(e) =>
                                c.updateItemDraft(reqItem.id, {
                                  oemNumber: e.target.value.toUpperCase(),
                                })
                              }
                              placeholder="04465-02220"
                              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none font-mono text-xs font-bold text-right"
                            />
                          </div>

                          <div className="sm:col-span-4">
                            <div className="flex items-center justify-between mb-1">
                              <label className="text-[11px] font-black text-slate-800">
                                سعر القطعة (ر.ي) *
                              </label>
                              {lineTotal > 0 && draft.offeredQty > 1 && (
                                <span className="text-[10.5px] font-black text-emerald-700">
                                  الإجمالي: {lineTotal.toLocaleString()}
                                </span>
                              )}
                            </div>
                            <input
                              type="number"
                              min={1}
                              dir="ltr"
                              value={draft.unitPriceYer}
                              onChange={(e) =>
                                c.updateItemDraft(reqItem.id, {
                                  unitPriceYer: e.target.value,
                                })
                              }
                              placeholder="مثال: 25000"
                              className={`w-full h-10 px-3 rounded-xl border bg-white outline-none font-mono text-sm font-black text-right ${
                                c.formErrors[`price_${reqItem.id}`]
                                  ? 'border-rose-500 ring-1 ring-rose-300'
                                  : 'border-blue-300 focus:border-[#0057FF]'
                              }`}
                            />
                            {c.formErrors[`price_${reqItem.id}`] && (
                              <p className="text-[11px] font-bold text-rose-600 mt-1">
                                {c.formErrors[`price_${reqItem.id}`]}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-4">
                            <label className="text-[11px] font-bold text-slate-600 block mb-1">
                              حالة القطعة
                            </label>
                            <select
                              value={draft.partCondition}
                              onChange={(e) =>
                                c.updateItemDraft(reqItem.id, {
                                  partCondition: e.target
                                    .value as QuotePartCondition,
                                })
                              }
                              className="w-full h-9.5 px-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white outline-none text-xs font-bold cursor-pointer"
                            >
                              {PART_CONDITION_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="sm:col-span-4">
                            <label className="text-[11px] font-bold text-slate-600 block mb-1">
                              درجة الجودة
                            </label>
                            <select
                              value={draft.qualityGrade}
                              onChange={(e) =>
                                c.updateItemDraft(reqItem.id, {
                                  qualityGrade: e.target
                                    .value as QuoteQualityGrade,
                                })
                              }
                              className="w-full h-9.5 px-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white outline-none text-xs font-bold cursor-pointer"
                            >
                              {QUALITY_GRADE_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-[11px] font-bold text-slate-600 block mb-1">
                              الضمان (أيام)
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={draft.warrantyDays}
                              onChange={(e) =>
                                c.updateItemDraft(reqItem.id, {
                                  warrantyDays: Math.max(
                                    0,
                                    Number(e.target.value)
                                  ),
                                })
                              }
                              className="w-full h-9.5 px-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-xs font-black text-center outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-[11px] font-bold text-slate-600 block mb-1">
                              الكمية
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={draft.offeredQty}
                              onChange={(e) =>
                                c.updateItemDraft(reqItem.id, {
                                  offeredQty: Math.max(
                                    1,
                                    Number(e.target.value)
                                  ),
                                })
                              }
                              className="w-full h-9.5 px-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-xs font-black text-center outline-none"
                            />
                          </div>
                        </div>

                        {/* صور القطعة الفعلية */}
                        <div
                          className={`p-3 rounded-xl border space-y-2 ${
                            c.formErrors[`photos_${reqItem.id}`]
                              ? 'bg-rose-50/60 border-rose-300'
                              : needsRealPhotos
                              ? 'bg-amber-50/50 border-amber-200'
                              : 'bg-slate-50/60 border-slate-200/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-black text-slate-800 inline-flex items-center gap-1.5">
                              <Camera className="w-3.5 h-3.5 text-[#0057FF]" />
                              <span>
                                {needsRealPhotos
                                  ? 'صور فعلية من المستودع (إلزامي صورتان على الأقل) *'
                                  : 'صور القطعة (اختياري)'}
                              </span>
                            </span>
                            <span
                              className={`text-[11px] font-mono font-black ${
                                needsRealPhotos && draft.photos.length < 2
                                  ? 'text-rose-600'
                                  : 'text-emerald-600'
                              }`}
                            >
                              {draft.photos.length} / {needsRealPhotos ? '2+' : '4'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            {draft.photos.map((ph) => (
                              <div
                                key={ph.id}
                                className="relative w-14 h-14 rounded-xl border border-slate-200 overflow-hidden bg-white"
                              >
                                <img
                                  src={ph.dataUrl}
                                  alt={ph.name}
                                  className="w-full h-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    c.removePhotoFromItemDraft(
                                      reqItem.id,
                                      ph.id
                                    )
                                  }
                                  className="absolute top-0.5 left-0.5 w-5 h-5 rounded-md bg-slate-900/80 text-white flex items-center justify-center cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}

                            {draft.photos.length < 4 && (
                              <label className="w-14 h-14 rounded-xl border border-dashed border-slate-300 hover:border-[#0057FF] bg-white flex flex-col items-center justify-center gap-0.5 cursor-pointer">
                                <ImagePlus className="w-4 h-4 text-[#0057FF]" />
                                <span className="text-[9px] font-black text-slate-600">
                                  إرفاق
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  multiple
                                  onChange={(e) => {
                                    c.addPhotosToItemDraft(
                                      reqItem.id,
                                      e.target.files
                                    );
                                    e.target.value = '';
                                  }}
                                  className="hidden"
                                />
                              </label>
                            )}
                          </div>

                          {c.formErrors[`photos_${reqItem.id}`] && (
                            <p className="text-[11px] font-bold text-rose-600">
                              {c.formErrors[`photos_${reqItem.id}`]}
                            </p>
                          )}
                        </div>

                        <input
                          type="text"
                          value={draft.sellerNotes}
                          onChange={(e) =>
                            c.updateItemDraft(reqItem.id, {
                              sellerNotes: e.target.value,
                            })
                          }
                          placeholder="ملاحظة التاجر على هذه القطعة (اختياري)..."
                          className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#0057FF] outline-none text-xs"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* شروط التوصيل وصلاحية العرض */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-black text-slate-800">
                <Truck className="w-4 h-4 text-[#0057FF]" />
                <span>شروط التوصيل وصلاحية السعر</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    طريقة التوصيل
                  </label>
                  <select
                    value={c.deliveryMethod}
                    onChange={(e) =>
                      c.setDeliveryMethod(e.target.value as QuoteDeliveryMethod)
                    }
                    className="w-full h-9.5 px-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold outline-none cursor-pointer"
                  >
                    {DELIVERY_METHOD_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    رسوم التوصيل (ر.ي)
                  </label>
                  <input
                    type="number"
                    min={0}
                    dir="ltr"
                    disabled={c.deliveryMethod === 'store_pickup'}
                    value={
                      c.deliveryMethod === 'store_pickup' ? '0' : c.deliveryFeeYer
                    }
                    onChange={(e) => c.setDeliveryFeeYer(e.target.value)}
                    className="w-full h-9.5 px-3 rounded-xl border border-slate-200 bg-white disabled:bg-slate-100 font-mono text-xs font-black text-right outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    مدة التجهيز (ساعات)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={72}
                    value={c.deliveryTimeHours}
                    onChange={(e) => c.setDeliveryTimeHours(e.target.value)}
                    className="w-full h-9.5 px-2.5 rounded-xl border border-slate-200 bg-white font-mono text-xs font-black text-center outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    صلاحية العرض
                  </label>
                  <select
                    value={c.validityHours}
                    onChange={(e) => c.setValidityHours(Number(e.target.value))}
                    className="w-full h-9.5 px-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold outline-none cursor-pointer"
                  >
                    <option value={12}>12 ساعة</option>
                    <option value={24}>24 ساعة</option>
                    <option value={48}>48 ساعة</option>
                    <option value={72}>3 أيام</option>
                  </select>
                </div>
              </div>

              {c.pricingSummary.includedCount > 1 && (
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={c.allowPartialAcceptance}
                    onChange={(e) =>
                      c.setAllowPartialAcceptance(e.target.checked)
                    }
                    className="w-4 h-4 rounded text-[#0057FF] cursor-pointer"
                  />
                  <span>
                    السماح للمشتري بقبول قطع منفردة من عرضي (أزل التحديد للبيع كحزمة كاملة فقط)
                  </span>
                </label>
              )}

              <input
                type="text"
                value={c.storeNotes}
                onChange={(e) => c.setStoreNotes(e.target.value)}
                placeholder="ملاحظة عامة للعميل (اختياري)..."
                className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-[#0057FF]"
              />
            </div>
          </div>

          {/* الشريط السفلي المالي وزر المتابعة */}
          <div className="px-5 py-4 bg-[#0A1128] text-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
            <div className="grid grid-cols-3 gap-3 flex-1 text-center sm:text-right">
              <div>
                <span className="text-[10px] font-bold text-slate-400 block">
                  إجمالي للمشتري
                </span>
                <span className="text-sm font-black whitespace-nowrap">
                  {c.pricingSummary.buyerGrandTotal.toLocaleString()} ر.ي
                </span>
              </div>
              <div className="border-x border-white/10 px-2">
                <span className="text-[10px] font-bold text-slate-400 block">
                  العمولة (5%)
                </span>
                <span className="text-sm font-black text-rose-400 whitespace-nowrap">
                  -{c.pricingSummary.commission.toLocaleString()} ر.ي
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-emerald-300 flex items-center justify-center sm:justify-start gap-1">
                  <Calculator className="w-3 h-3" />
                  <span>صافي مستحقك</span>
                </span>
                <span className="text-sm font-black text-[#FDE047] whitespace-nowrap">
                  {c.pricingSummary.netSellerPayout.toLocaleString()} ر.ي
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={c.handleValidateAndOpenConfirm}
              className="h-11 px-6 rounded-xl bg-[#0057FF] hover:bg-blue-500 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>مراجعة وإرسال للعميل</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= 2. نافذة التأكيد النهائي (توضّح أنها سوف تذهب للعميل) ================= */}
      {c.isConfirmModalOpen && (
        <div
          dir="rtl"
          onClick={() => !c.isSubmittingQuote && c.setIsConfirmModalOpen(false)}
          className="fixed inset-0 z-[60] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="bg-[#0057FF] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Send className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-base font-black">
                    تأكيد إرسال التسعيرة إلى العميل
                  </h3>
                  <p className="text-[11px] font-bold text-blue-100">
                    سيصل هذا العرض فوراً إلى المشتري للمقارنة والترسية
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={c.isSubmittingQuote}
                onClick={() => c.setIsConfirmModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs font-bold text-blue-950 leading-relaxed flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#0057FF] shrink-0 mt-0.5" />
                <span>
                  بضغطك على <strong>«اعتماد وإرسال للعميل»</strong> سوف تذهب هذه التسعيرة مباشرة إلى صاحب الطلب ({request.request_code}) كعرض رسمي ملزم طوال مدة صلاحيته ({c.validityHours} ساعة)، وبسرية تامة عن بقية المتاجر.
                </span>
              </div>

              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden text-xs">
                {c.itemDrafts
                  .filter((d) => d.included)
                  .map((d) => (
                    <div
                      key={String(d.requestItemId)}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white"
                    >
                      <div className="min-w-0">
                        <p className="font-black text-slate-900 truncate">
                          {d.offeredPartName} × {d.offeredQty}
                        </p>
                        <p className="text-[10.5px] text-slate-500">
                          ضمان {d.warrantyDays} يوم •{' '}
                          {
                            PART_CONDITION_OPTIONS.find(
                              (o) => o.value === d.partCondition
                            )?.label
                          }
                        </p>
                      </div>
                      <span className="font-black text-slate-900 whitespace-nowrap">
                        {(
                          Number(d.unitPriceYer) * d.offeredQty
                        ).toLocaleString()}{' '}
                        ر.ي
                      </span>
                    </div>
                  ))}
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-emerald-800 block">
                    صافي مستحقك المتوقع عند الترسية
                  </span>
                  <span className="text-[10.5px] text-emerald-700">
                    إجمالي للمشتري: {c.pricingSummary.buyerGrandTotal.toLocaleString()} ر.ي (بعد عمولة 5%)
                  </span>
                </div>
                <strong className="text-base font-black text-emerald-800 whitespace-nowrap">
                  {c.pricingSummary.netSellerPayout.toLocaleString()} ر.ي
                </strong>
              </div>
            </div>

            <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={c.isSubmittingQuote}
                onClick={() => c.setIsConfirmModalOpen(false)}
                className="h-10.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-black cursor-pointer"
              >
                رجوع للتعديل
              </button>
              <button
                type="button"
                disabled={c.isSubmittingQuote}
                onClick={c.handleConfirmSubmitQuote}
                className="h-10.5 px-6 rounded-xl bg-[#0057FF] hover:bg-blue-700 text-white text-xs font-black inline-flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
              >
                {c.isSubmittingQuote ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري الإرسال للعميل...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>اعتماد وإرسال للعميل</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};