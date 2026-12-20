'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Crosshair,
  ExternalLink,
  FileText,
  Loader2,
  MapPin,
  Package,
  Phone,
  Store,
  Trash2,
  Truck,
  User,
  Wrench,
} from 'lucide-react';
import {
  DELIVERY_PERIOD_PRESETS,
  DeliveryMethod,
  OrderDraftDetails,
  YEMEN_CARGO_OFFICES,
  YEMEN_GOVERNORATES,
} from '../types';

interface YemenCreateOrderPanelProps {
  isWorkshop: boolean;
  workshopName?: string | null;
  orderDraft: OrderDraftDetails;
  onChange: (patch: Partial<OrderDraftDetails>) => void;
  errors: Record<string, string>;
  onBackToCart: () => void;
}

export const YemenCreateOrderPanel = ({
  isWorkshop,
  workshopName,
  orderDraft,
  onChange,
  errors,
  onBackToCart,
}: YemenCreateOrderPanelProps) => {
  const [isLocating, setIsLocating] = useState(false);
  const [geoMessage, setGeoMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const activeGov =
    YEMEN_GOVERNORATES.find((g) => g.id === orderDraft.governorateId) ??
    YEMEN_GOVERNORATES[0];

  const handleGovernorateSelect = (govId: string) => {
    const gov = YEMEN_GOVERNORATES.find((g) => g.id === govId);
    onChange({
      governorateId: govId,
      district: gov?.districts[0] ?? '',
      deliveryMethod:
        orderDraft.deliveryMethod === 'store_pickup'
          ? 'store_pickup'
          : gov?.isMainHub
          ? 'city_courier'
          : 'intercity_cargo',
    });
  };

  // التقاط إحداثيات GPS الحقيقية وحفظها لتوجيه المندوب
  const handleDetectCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoMessage({
        type: 'error',
        text: 'المتصفح لا يدعم تحديد الموقع التلقائي، يمكنك لصق رابط لوكيشن واتساب.',
      });
      return;
    }

    setIsLocating(true);
    setGeoMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        const accuracy = Math.round(position.coords.accuracy || 0);
        const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;

        onChange({
          gpsOrWhatsappLocation: mapsUrl,
          savedCoords: {
            latitude: lat,
            longitude: lng,
            accuracyMeters: accuracy,
            mapsUrl,
            capturedAt: new Date().toISOString(),
          },
        });

        setGeoMessage({
          type: 'success',
          text: `تم تثبيت وحفظ إحداثيات موقعك بنجاح (دقة تقريبية ${accuracy} متر).`,
        });
        setIsLocating(false);
      },
      (err) => {
        let errorText = 'تعذر التقاط الموقع حالياً، يرجى تفعيل الـ GPS والمحاولة مجدداً.';
        if (err.code === err.PERMISSION_DENIED) {
          errorText =
            'تم رفض إذن الوصول للموقع؛ يرجى السماح للمتصفح بالوصول للموقع أو لصق رابط خرائط جوجل.';
        } else if (err.code === err.TIMEOUT) {
          errorText = 'انتهت مهلة التقاط الإشارة، حاول مجدداً في مكان مكشوف.';
        }
        setGeoMessage({ type: 'error', text: errorText });
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  };

  return (
    <section
      dir="rtl"
      className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base sm:text-lg font-black text-slate-900">
              {isWorkshop
                ? 'إنشاء أمر توريد للورشة وبيانات الاستلام'
                : 'إنشاء الطلب وبيانات التوصيل'}
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-900 text-white text-[10.5px] font-bold">
              {isWorkshop ? (
                <>
                  <Wrench className="w-3 h-3 text-[#FDE047]" />
                  <span>{workshopName || 'حساب ورشة معتمدة (B2B)'}</span>
                </>
              ) : (
                <>
                  <User className="w-3 h-3 text-blue-300" />
                  <span>طلب عميل فردي</span>
                </>
              )}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {isWorkshop
              ? 'أكمل بيانات استلام الورشة والموقع الجغرافي لتسريع وصول قطع الصيانة'
              : 'أدخل بيانات الاستلام وموقعك بدقة ليسهل على المندوب الوصول إليك دون تأخير'}
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToCart}
          className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span>العودة للسلة</span>
        </button>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {/* 1. طريقة الاستلام */}
        <div className="space-y-2.5">
          <label className="text-xs font-black text-slate-800 block">
            1. اختر طريقة الاستلام المناسبة *
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: 'city_courier' as DeliveryMethod,
                title: isWorkshop ? 'توصيل لمقر الورشة' : 'توصيل داخل المدينة',
                desc: isWorkshop
                  ? 'مندوب سريع مباشر لبوابة الورشة'
                  : 'مندوب سريع لباب منزلك أو موقعك',
                badge: 'سريع',
                icon: Truck,
              },
              {
                id: 'intercity_cargo' as DeliveryMethod,
                title: 'شحن للمحافظات',
                desc: 'عبر شركات ومكاتب النقل اليمنية',
                badge: 'بين المحافظات',
                icon: Package,
              },
              {
                id: 'store_pickup' as DeliveryMethod,
                title: 'استلام من المتجر',
                desc: isWorkshop
                  ? 'إرسال عامل الورشة للاستلام الفوري'
                  : 'استلام مباشر من فرع المتجر',
                badge: 'مجاني 0 ر.ي',
                icon: Store,
              },
            ].map((opt) => {
              const Icon = opt.icon;
              const selected = orderDraft.deliveryMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ deliveryMethod: opt.id })}
                  className={`p-3.5 rounded-xl border text-right transition-all cursor-pointer space-y-1.5 ${
                    selected
                      ? 'border-[#0057FF] bg-blue-50/30 ring-1 ring-[#0057FF]'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Icon
                      className={`w-4 h-4 ${
                        selected ? 'text-[#0057FF]' : 'text-slate-500'
                      }`}
                    />
                    <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {opt.badge}
                    </span>
                  </div>
                  <p className="text-[13px] font-black text-slate-900">
                    {opt.title}
                  </p>
                  <p className="text-[11px] text-slate-500">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. بيانات المستلم */}
        <div className="space-y-4 pt-3 border-t border-slate-100">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
                {isWorkshop ? (
                  <Wrench className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <User className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>
                  {orderDraft.deliveryMethod === 'intercity_cargo'
                    ? 'الاسم الرباعي للمستلم (للهوية) *'
                    : isWorkshop
                    ? 'اسم الورشة / المركز *'
                    : 'الاسم الكامل للمستلم *'}
                </span>
              </label>
              <input
                type="text"
                value={orderDraft.recipientName}
                onChange={(e) => onChange({ recipientName: e.target.value })}
                placeholder={
                  isWorkshop
                    ? 'مثال: ورشة الأمل لصيانة السيارات'
                    : 'مثال: معاذ اليعري'
                }
                className={`w-full h-10 px-3.5 rounded-xl border bg-white outline-none text-sm font-bold text-slate-900 ${
                  errors.recipientName
                    ? 'border-rose-400'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
              />
              {errors.recipientName && (
                <p className="text-[11px] font-bold text-rose-600 mt-1">
                  {errors.recipientName}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>رقم الجوال الأساسي (واتساب) *</span>
              </label>
              <input
                type="tel"
                dir="ltr"
                maxLength={9}
                value={orderDraft.primaryPhone}
                onChange={(e) =>
                  onChange({ primaryPhone: e.target.value.replace(/\D/g, '') })
                }
                placeholder="77XXXXXXX"
                className={`w-full h-10 px-3.5 rounded-xl border bg-white outline-none font-mono text-sm font-bold text-slate-900 text-right ${
                  errors.primaryPhone
                    ? 'border-rose-400'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
              />
              {errors.primaryPhone && (
                <p className="text-[11px] font-bold text-rose-600 mt-1">
                  {errors.primaryPhone}
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>رقم احتياطي (شبكة أخرى)</span>
              </label>
              <input
                type="tel"
                dir="ltr"
                maxLength={9}
                value={orderDraft.backupPhone}
                onChange={(e) =>
                  onChange({ backupPhone: e.target.value.replace(/\D/g, '') })
                }
                placeholder="71 / 73 / 78XXXXXXX"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none font-mono text-sm font-bold text-slate-900 text-right"
              />
            </div>
          </div>

          {isWorkshop && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  اسم الفني أو أمين المخزن المستلم بالورشة
                </label>
                <input
                  type="text"
                  value={orderDraft.workshopReceiverName}
                  onChange={(e) =>
                    onChange({ workshopReceiverName: e.target.value })
                  }
                  placeholder="مثال: م. صالح (رئيس الميكانيكيين)"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900"
                />
              </div>

              <label className="flex items-center gap-2.5 self-end h-10 px-3 rounded-xl bg-white border border-slate-200 cursor-pointer text-xs font-bold text-slate-800">
                <input
                  type="checkbox"
                  checked={orderDraft.needTaxInvoice}
                  onChange={(e) =>
                    onChange({ needTaxInvoice: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-[#0057FF] cursor-pointer"
                />
                <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                <span>إصدار فاتورة ضريبية مختومة باسم الورشة</span>
              </label>
            </div>
          )}
        </div>

        {/* 3. تفاصيل العنوان + GPS + فترات التوصيل (من / إلى) */}
        {orderDraft.deliveryMethod === 'city_courier' && (
          <div className="space-y-5 pt-4 border-t border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  المحافظة *
                </label>
                <select
                  value={orderDraft.governorateId}
                  onChange={(e) => handleGovernorateSelect(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900 cursor-pointer"
                >
                  {YEMEN_GOVERNORATES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nameAr}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-emerald-700 font-semibold mt-1">
                  {activeGov.eta}
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  المديرية / الحي *
                </label>
                <select
                  value={orderDraft.district}
                  onChange={(e) => onChange({ district: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900 cursor-pointer"
                >
                  {activeGov.districts.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                أقرب معلم بارز أو اسم الشارع (دليل المندوب) *
              </label>
              <input
                type="text"
                value={orderDraft.nearestLandmark}
                onChange={(e) => onChange({ nearestLandmark: e.target.value })}
                placeholder="مثال: جولة المصباحي - جوار صيدلية الحياة - بوابة الورشة"
                className={`w-full h-10 px-3.5 rounded-xl border bg-white outline-none text-sm text-slate-900 ${
                  errors.nearestLandmark
                    ? 'border-rose-400'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
              />
              {errors.nearestLandmark && (
                <p className="text-[11px] font-bold text-rose-600 mt-1">
                  {errors.nearestLandmark}
                </p>
              )}
            </div>

            {/* تحديد الموقع الجغرافي GPS وحفظ الإحداثيات */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#0057FF]" />
                    <span>تحديد موقعك الجغرافي (دليل مباشر للموصل)</span>
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    اضغط لتثبيت إحداثيات موقعك الحالية تلقائياً أو الصق رابط
                    لوكيشن واتساب
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDetectCurrentLocation}
                  disabled={isLocating}
                  className="h-9 px-4 rounded-xl bg-slate-900 hover:bg-[#0057FF] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isLocating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>جاري التقاط الإحداثيات...</span>
                    </>
                  ) : (
                    <>
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>تحديد موقعي الحالي (GPS)</span>
                    </>
                  )}
                </button>
              </div>

              <input
                type="text"
                dir="ltr"
                value={orderDraft.gpsOrWhatsappLocation}
                onChange={(e) =>
                  onChange({ gpsOrWhatsappLocation: e.target.value })
                }
                placeholder="https://www.google.com/maps?q=15.3694,44.1910"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-xs font-mono text-slate-800 text-right"
              />

              {orderDraft.savedCoords && (
                <div className="p-3 rounded-xl bg-white border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>تم حفظ الموقع للمندوب:</span>
                    <span dir="ltr" className="font-mono text-slate-800">
                      {orderDraft.savedCoords.latitude},{' '}
                      {orderDraft.savedCoords.longitude}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={orderDraft.savedCoords.mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0057FF] hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>معاينة الخريطة</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        onChange({
                          savedCoords: null,
                          gpsOrWhatsappLocation: '',
                        });
                        setGeoMessage(null);
                      }}
                      className="text-rose-600 hover:bg-rose-50 p-1 rounded-md cursor-pointer"
                      aria-label="مسح الإحداثيات"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {geoMessage && !orderDraft.savedCoords && (
                <p
                  className={`text-[11px] font-bold flex items-center gap-1.5 ${
                    geoMessage.type === 'error'
                      ? 'text-rose-600'
                      : 'text-emerald-700'
                  }`}
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{geoMessage.text}</span>
                </p>
              )}
            </div>

            {/* فترة التوصيل بحقلَي "من" و "إلى" داخل كل فترة */}
            <div className="space-y-2.5">
              <label className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#0057FF]" />
                <span>فترة التوصيل المفضلة (حدد الوقت من — إلى)</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DELIVERY_PERIOD_PRESETS.map((period) => {
                  const isActive = orderDraft.deliveryWindow === period.id;
                  return (
                    <div
                      key={period.id}
                      onClick={() => {
                        if (!isActive) {
                          onChange({
                            deliveryWindow: period.id,
                            deliveryFromTime: period.defaultFrom,
                            deliveryToTime: period.defaultTo,
                          });
                        }
                      }}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-3 ${
                        isActive
                          ? 'border-[#0057FF] ring-1 ring-[#0057FF] bg-blue-50/20'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-900">
                          {period.title}
                        </span>
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            isActive ? 'border-[#0057FF]' : 'border-slate-300'
                          }`}
                        >
                          {isActive && (
                            <span className="w-2 h-2 rounded-full bg-[#0057FF]" />
                          )}
                        </span>
                      </div>

                      <div
                        className="grid grid-cols-2 gap-2.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div>
                          <label className="text-[10.5px] font-bold text-slate-500 block mb-1">
                            من الساعة
                          </label>
                          <input
                            type="time"
                            value={
                              isActive
                                ? orderDraft.deliveryFromTime
                                : period.defaultFrom
                            }
                            onFocus={() => {
                              if (!isActive) {
                                onChange({
                                  deliveryWindow: period.id,
                                  deliveryFromTime: period.defaultFrom,
                                  deliveryToTime: period.defaultTo,
                                });
                              }
                            }}
                            onChange={(e) =>
                              onChange({
                                deliveryWindow: period.id,
                                deliveryFromTime: e.target.value,
                              })
                            }
                            className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white focus:border-[#0057FF] outline-none font-mono text-xs font-bold text-slate-900"
                          />
                        </div>

                        <div>
                          <label className="text-[10.5px] font-bold text-slate-500 block mb-1">
                            إلى الساعة
                          </label>
                          <input
                            type="time"
                            value={
                              isActive
                                ? orderDraft.deliveryToTime
                                : period.defaultTo
                            }
                            onFocus={() => {
                              if (!isActive) {
                                onChange({
                                  deliveryWindow: period.id,
                                  deliveryFromTime: period.defaultFrom,
                                  deliveryToTime: period.defaultTo,
                                });
                              }
                            }}
                            onChange={(e) =>
                              onChange({
                                deliveryWindow: period.id,
                                deliveryToTime: e.target.value,
                              })
                            }
                            className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white focus:border-[#0057FF] outline-none font-mono text-xs font-bold text-slate-900"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {orderDraft.deliveryMethod === 'intercity_cargo' && (
          <div className="space-y-4 pt-3 border-t border-slate-100">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
              تشترط مكاتب النقل بين المحافظات اليمنية مطابقة{' '}
              <strong>الاسم الرباعي والبطاقة الشخصية</strong> عند استلام الطرد.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  محافظة الوصول *
                </label>
                <select
                  value={orderDraft.governorateId}
                  onChange={(e) => handleGovernorateSelect(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-xs font-bold cursor-pointer"
                >
                  {YEMEN_GOVERNORATES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nameAr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  المنطقة / فرع الاستلام *
                </label>
                <select
                  value={orderDraft.district}
                  onChange={(e) => onChange({ district: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-xs font-bold cursor-pointer"
                >
                  {activeGov.districts.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  شركة النقل المفضلة
                </label>
                <select
                  value={orderDraft.cargoCompany}
                  onChange={(e) => onChange({ cargoCompany: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-xs font-bold cursor-pointer"
                >
                  {YEMEN_CARGO_OFFICES.map((office) => (
                    <option key={office} value={office}>
                      {office}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                فرع مكتب النقل أو عنوان الاستلام *
              </label>
              <input
                type="text"
                value={orderDraft.nearestLandmark}
                onChange={(e) => onChange({ nearestLandmark: e.target.value })}
                placeholder="مثال: مكتب البراق فرع الحوبان"
                className={`w-full h-10 px-3.5 rounded-xl border bg-white outline-none text-sm ${
                  errors.nearestLandmark
                    ? 'border-rose-400'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
              />
              {errors.nearestLandmark && (
                <p className="text-[11px] font-bold text-rose-600 mt-1">
                  {errors.nearestLandmark}
                </p>
              )}
            </div>
          </div>
        )}

        {orderDraft.deliveryMethod === 'store_pickup' && (
          <div className="space-y-4 pt-3 border-t border-slate-100">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
              الاستلام المباشر من المتجر <strong>مجاني (0 ر.ي)</strong>، ويصدر
              لك النظام رمز استلام سري (PIN) لتقديمه لأمين مستودع المتجر.
            </div>

            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={orderDraft.isDelegatePickup}
                onChange={(e) =>
                  onChange({ isDelegatePickup: e.target.checked })
                }
                className="w-4 h-4 rounded text-[#0057FF] cursor-pointer"
              />
              <span>
                تفويض شخص آخر ({isWorkshop ? 'عامل الورشة' : 'سائق أو قريب'})
                للاستلام من المتجر
              </span>
            </label>

            {orderDraft.isDelegatePickup && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    اسم المفوّض بالاستلام *
                  </label>
                  <input
                    type="text"
                    value={orderDraft.delegateName}
                    onChange={(e) => onChange({ delegateName: e.target.value })}
                    placeholder="الاسم الكامل للمفوّض"
                    className={`w-full h-10 px-3.5 rounded-xl border bg-white outline-none text-sm font-bold ${
                      errors.delegateName
                        ? 'border-rose-400'
                        : 'border-slate-200 focus:border-[#0057FF]'
                    }`}
                  />
                  {errors.delegateName && (
                    <p className="text-[11px] font-bold text-rose-600 mt-1">
                      {errors.delegateName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    رقم جوال المفوّض *
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    maxLength={9}
                    value={orderDraft.delegatePhone}
                    onChange={(e) =>
                      onChange({
                        delegatePhone: e.target.value.replace(/\D/g, ''),
                      })
                    }
                    placeholder="77XXXXXXX"
                    className={`w-full h-10 px-3.5 rounded-xl border bg-white outline-none font-mono text-sm font-bold text-right ${
                      errors.delegatePhone
                        ? 'border-rose-400'
                        : 'border-slate-200 focus:border-[#0057FF]'
                    }`}
                  />
                  {errors.delegatePhone && (
                    <p className="text-[11px] font-bold text-rose-600 mt-1">
                      {errors.delegatePhone}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div>
          <input
            type="text"
            value={orderDraft.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder="ملاحظات إضافية للمندوب أو المتجر (اختياري)..."
            className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none text-xs text-slate-800"
          />
        </div>
      </div>
    </section>
  );
};