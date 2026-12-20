'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  Car,
  Check,
  Clock,
  FileText,
  ImagePlus,
  Layers,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  CONDITION_OPTIONS,
  IMAGE_TYPE_LABELS,
  REGION_SPEC_LABELS,
  RequestedPartCondition,
  RFQ_PART_CATEGORIES,
  RfqImageType,
  RfqUrgencyLevel,
  TRANSMISSION_LABELS,
  VEHICLE_BRANDS_MODELS,
  VehicleRegionSpec,
  VehicleTransmission,
  YEMEN_RFQ_CITIES,
} from '../../../features/rfq/types';
import { useCustomPartRequest } from '../../../features/rfq/hooks/useRfqWorkspace';
import { RfqBroadcastModal } from '../../../features/rfq/components/RfqBroadcastModal';

const YEARS_LIST = Array.from({ length: 28 }, (_, i) => String(2026 - i));

export default function CustomPartRequestPage() {
  const s = useCustomPartRequest();
  const availableModels = VEHICLE_BRANDS_MODELS[s.brand] ?? ['موديل آخر'];

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8FAFC] pb-28 sm:pb-14">
      {/* الترويسة المدمجة */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[980px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              aria-label="العودة"
              className="w-9 h-9 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center justify-center shrink-0 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black text-slate-900 truncate flex items-center gap-2">
                <span>
                  {s.isWorkshop ? 'طلب تسعير قطع للورشة' : 'اطلب قطعة مخصصة'}
                </span>
                {s.isWorkshop && (
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[10.5px] font-black">
                    <Wrench className="w-3 h-3" /> B2B
                  </span>
                )}
              </h1>
              <p className="text-[11px] font-bold text-slate-500 truncate">
                أدخل مواصفات مركبتك والقطع المطلوبة لبثّها لجميع المتاجر المتخصصة فوراً
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={s.handleResetForm}
            className="h-9 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">إعادة تعيين</span>
          </button>
        </div>
      </header>

      <main className="max-w-[980px] mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-5">
        {/* ================= 1. بطاقة بيانات المركبة ورقم الهيكل ================= */}
        <section className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-2xl bg-blue-50 text-[#0057FF] flex items-center justify-center shrink-0">
                <Car className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-black text-slate-900">
                  1. بيانات المركبة ورقم الهيكل (VIN)
                </h2>
                <p className="text-[11.5px] font-semibold text-slate-500">
                  تحديد المواصفات بدقة يمنع اختلاف القطع بين الوارد الخليجي والأمريكي
                </p>
              </div>
            </div>

            {s.savedVehicles.length > 0 && (
              <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs font-black">
                <button
                  type="button"
                  onClick={() => s.setVehicleMode('manual')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    s.vehicleMode === 'manual'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  إدخال يدوي
                </button>
                <button
                  type="button"
                  onClick={() => s.setVehicleMode('garage')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    s.vehicleMode === 'garage'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  سياراتي ({s.savedVehicles.length})
                </button>
              </div>
            )}
          </div>

          {s.vehicleMode === 'garage' && s.savedVehicles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {s.savedVehicles.map((veh) => {
                const selected = String(s.selectedSavedId) === String(veh.id);
                return (
                  <button
                    key={veh.id}
                    type="button"
                    onClick={() => s.handleSelectSavedVehicle(veh)}
                    className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer space-y-1 ${
                      selected
                        ? 'border-[#0057FF] bg-blue-50/35 ring-1 ring-[#0057FF]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-slate-900 truncate">
                        {veh.title}
                      </span>
                      {selected && (
                        <span className="w-4 h-4 rounded-full bg-[#0057FF] text-white flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    {veh.vin_number && (
                      <p dir="ltr" className="text-[11px] font-mono text-slate-500 text-right truncate">
                        VIN: {veh.vin_number}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  الشركة المصنعة *
                </label>
                <select
                  value={s.brand}
                  onChange={(e) => {
                    const nextBrand = e.target.value;
                    s.setBrand(nextBrand);
                    s.setModel(VEHICLE_BRANDS_MODELS[nextBrand]?.[0] ?? 'موديل آخر');
                  }}
                  className="w-full h-10.5 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900 cursor-pointer"
                >
                  {Object.keys(VEHICLE_BRANDS_MODELS).map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  الموديل *
                </label>
                <select
                  value={s.model}
                  onChange={(e) => s.setModel(e.target.value)}
                  className="w-full h-10.5 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900 cursor-pointer"
                >
                  {availableModels.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  سنة الصنع *
                </label>
                <select
                  value={s.year}
                  onChange={(e) => s.setYear(e.target.value)}
                  className="w-full h-10.5 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900 cursor-pointer"
                >
                  {YEARS_LIST.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  المواصفات / الوارد
                </label>
                <select
                  value={s.regionSpec}
                  onChange={(e) => s.setRegionSpec(e.target.value as VehicleRegionSpec)}
                  className="w-full h-10.5 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900 cursor-pointer"
                >
                  {Object.entries(REGION_SPEC_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  ناقل الحركة (الجير)
                </label>
                <select
                  value={s.transmission}
                  onChange={(e) => s.setTransmission(e.target.value as VehicleTransmission)}
                  className="w-full h-10.5 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900 cursor-pointer"
                >
                  {Object.entries(TRANSMISSION_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  حجم المحرك / الفئة (اختياري)
                </label>
                <input
                  type="text"
                  value={s.engine}
                  onChange={(e) => s.setEngine(e.target.value)}
                  placeholder="مثال: 2.5L 4 سلندر أو 6 سلندر"
                  className="w-full h-10.5 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900"
                />
              </div>
            </div>
          )}

          {/* حقل رقم الهيكل VIN */}
          <div className="pt-1">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700">
                رقم الهيكل / الشاصي (VIN — 17 خانة){' '}
                {s.isWorkshop ? (
                  <span className="text-rose-600">* (إلزامي للورش)</span>
                ) : (
                  <span className="text-slate-400 font-semibold">(اختياري — يضمن التوافق الدقيق)</span>
                )}
              </label>
              <span
                dir="ltr"
                className={`text-[11px] font-mono font-black ${
                  s.vinNumber.length === 17
                    ? 'text-emerald-600'
                    : s.vinNumber.length > 0
                    ? 'text-amber-600'
                    : 'text-slate-400'
                }`}
              >
                {s.vinNumber.length} / 17
              </span>
            </div>
            <input
              type="text"
              dir="ltr"
              maxLength={17}
              value={s.vinNumber}
              onChange={(e) =>
                s.setVinNumber(
                  e.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '')
                )
              }
              placeholder="JTDBR32E880194821"
              className={`w-full h-11 px-4 rounded-xl border bg-slate-50/70 focus:bg-white outline-none font-mono text-sm font-black tracking-[0.18em] text-right uppercase transition-colors ${
                s.errors.vinNumber
                  ? 'border-rose-400 focus:border-rose-500'
                  : s.vinNumber.length === 17
                  ? 'border-emerald-400 focus:border-emerald-500'
                  : 'border-slate-200 focus:border-[#0057FF]'
              }`}
            />
            {s.errors.vinNumber && (
              <p className="text-[11.5px] font-bold text-rose-600 mt-1">
                {s.errors.vinNumber}
              </p>
            )}
          </div>
        </section>

        {/* ================= 2. بطاقة القطع المطلوبة ================= */}
        <section className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-black text-slate-900">
                  2. تفاصيل القطع المطلوبة ({s.items.length})
                </h2>
                <p className="text-[11.5px] font-semibold text-slate-500">
                  أضف قطعة واحدة أو قائمة قطع متعددة لنفس المركبة في بث واحد
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={s.handleAddItem}
              className="h-9.5 px-4 rounded-xl bg-[#0A1128] hover:bg-[#0057FF] text-white text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة قطعة أخرى</span>
            </button>
          </div>

          {/* شريط الحالة الافتراضية السريعة لكل القطع */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-600 block">
              الحالة المفضلة للقطع (يمكنك تخصيصها لكل قطعة بالأسفل):
            </span>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {CONDITION_OPTIONS.map((opt) => {
                const active = s.defaultCondition === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => s.handleGlobalConditionChange(opt.id)}
                    className={`p-3 rounded-2xl border text-right transition-all cursor-pointer relative ${
                      active
                        ? 'border-[#0057FF] bg-blue-50/40 ring-1 ring-[#0057FF]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    {active && (
                      <span className="absolute top-2.5 left-2.5 w-4 h-4 rounded-full bg-[#0057FF] text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                    <p className="text-xs font-black text-slate-900 pl-4">
                      {opt.label}
                    </p>
                    <p className="text-[10.5px] font-semibold text-slate-500 mt-0.5 leading-snug">
                      {opt.shortDesc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* قائمة بنود القطع الديناميكية */}
          <div className="space-y-3.5">
            {s.items.map((item, idx) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/60 space-y-3.5"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                  <span className="text-xs font-black text-slate-800 inline-flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-[#0057FF] text-white text-[11px] inline-flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span>بيانات القطعة #{idx + 1}</span>
                  </span>

                  {s.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => s.handleRemoveItem(item.id)}
                      className="text-xs font-bold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف البند</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-6">
                    <label className="text-[11.5px] font-bold text-slate-700 block mb-1">
                      اسم القطعة المطلوبة *
                    </label>
                    <input
                      type="text"
                      value={item.partName}
                      onChange={(e) =>
                        s.handleUpdateItem(item.id, { partName: e.target.value })
                      }
                      placeholder="مثال: شمعة أمامية يمين LED / صدام أمامي / طرمبة بنزين"
                      className={`w-full h-10 px-3.5 rounded-xl border bg-white outline-none text-xs sm:text-sm font-bold text-slate-900 ${
                        s.errors[`part_${item.id}`]
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-slate-200 focus:border-[#0057FF]'
                      }`}
                    />
                    {s.errors[`part_${item.id}`] && (
                      <p className="text-[11px] font-bold text-rose-600 mt-1">
                        {s.errors[`part_${item.id}`]}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-4">
                    <label className="text-[11.5px] font-bold text-slate-700 block mb-1">
                      قسم القطعة (لتوجيه التجار)
                    </label>
                    <select
                      value={item.categoryId}
                      onChange={(e) =>
                        s.handleUpdateItem(item.id, {
                          categoryId: Number(e.target.value),
                        })
                      }
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      {RFQ_PART_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[11.5px] font-bold text-slate-700 block mb-1">
                      الكمية
                    </label>
                    <div className="flex items-center h-10 rounded-xl border border-slate-200 bg-white px-1">
                      <button
                        type="button"
                        onClick={() =>
                          s.handleUpdateItem(item.id, {
                            quantity: Math.max(1, item.quantity - 1),
                          })
                        }
                        aria-label="تقليل الكمية"
                        className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="flex-1 text-center text-sm font-black text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          s.handleUpdateItem(item.id, {
                            quantity: item.quantity + 1,
                          })
                        }
                        aria-label="زيادة الكمية"
                        className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-900 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-4">
                    <label className="text-[11.5px] font-bold text-slate-700 block mb-1">
                      رقم القطعة OEM (اختياري)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={item.partNumber}
                      onChange={(e) =>
                        s.handleUpdateItem(item.id, {
                          partNumber: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder="81110-02M70"
                      className="w-full h-9.5 px-3 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none font-mono text-xs font-bold text-slate-900 text-right"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="text-[11.5px] font-bold text-slate-700 block mb-1">
                      حالة هذه القطعة
                    </label>
                    <select
                      value={item.condition}
                      onChange={(e) =>
                        s.handleUpdateItem(item.id, {
                          condition: e.target.value as RequestedPartCondition,
                        })
                      }
                      className="w-full h-9.5 px-2.5 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      {CONDITION_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-5">
                    <label className="text-[11.5px] font-bold text-slate-700 block mb-1">
                      ملاحظات القطعة (الجهة / اللون / رقم الفيشة)
                    </label>
                    <input
                      type="text"
                      value={item.notes}
                      onChange={(e) =>
                        s.handleUpdateItem(item.id, { notes: e.target.value })
                      }
                      placeholder="مثال: جهة الراكب، أبيض لؤلؤي، فيشة 4 خطوط..."
                      className="w-full h-9.5 px-3 rounded-xl border border-slate-200 bg-white focus:border-[#0057FF] outline-none text-xs text-slate-800"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= 3. الموقع، الأولوية، والصور المرفقة ================= */}
        <section className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
            <span className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900">
                3. موقع التوصيل، الأولوية، والصور التوضيحية
              </h2>
              <p className="text-[11.5px] font-semibold text-slate-500">
                تساعد في إعطاء الأولوية للتجار الأقرب إليك وتوضيح شكل القطعة بصرياً
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                المحافظة *
              </label>
              <select
                value={s.cityId}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  s.setCityId(id);
                  const found = YEMEN_RFQ_CITIES.find((c) => c.id === id);
                  s.setDeliveryDistrict(found?.districts[0] ?? '');
                }}
                className="w-full h-10.5 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900 cursor-pointer"
              >
                {YEMEN_RFQ_CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                المديرية / الحي *
              </label>
              <select
                value={s.deliveryDistrict}
                onChange={(e) => s.setDeliveryDistrict(e.target.value)}
                className="w-full h-10.5 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900 cursor-pointer"
              >
                {s.activeCity.districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1 mb-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span>أولوية الطلب</span>
              </label>
              <select
                value={s.urgencyLevel}
                onChange={(e) =>
                  s.setUrgencyLevel(e.target.value as RfqUrgencyLevel)
                }
                className="w-full h-10.5 px-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none text-xs font-bold text-slate-900 cursor-pointer"
              >
                <option value="normal">عادي (استقبال العروض خلال 48 ساعة)</option>
                <option value="urgent">مستعجل — السيارة متوقفة (24 ساعة)</option>
              </select>
            </div>
          </div>

          {s.items.length > 1 && (
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={s.allowPartialQuotes}
                onChange={(e) => s.setAllowPartialQuotes(e.target.checked)}
                className="w-4 h-4 rounded text-[#0057FF] cursor-pointer"
              />
              <span>
                السماح للتجار بتقديم عروض جزئية (إذا توفرت لديهم بعض القطع المطلوبة فقط)
              </span>
            </label>
          )}

          {/* الصور المرفقة */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 inline-flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-slate-400" />
                <span>صور توضيحية (اختياري — حتى 5 صور، تُضغط تلقائياً لسرعة البث)</span>
              </label>
              <span className="text-[11px] font-mono font-bold text-slate-400">
                {s.photos.length} / 5
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {s.photos.map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col"
                >
                  <div className="relative aspect-square">
                    <img
                      src={photo.dataUrl}
                      alt={photo.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => s.handleRemovePhoto(photo.id)}
                      aria-label="حذف الصورة"
                      className="absolute top-1.5 left-1.5 w-6 h-6 rounded-lg bg-slate-900/80 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <select
                    value={photo.imageType}
                    onChange={(e) =>
                      s.handleUpdatePhotoType(
                        photo.id,
                        e.target.value as RfqImageType
                      )
                    }
                    className="w-full px-1.5 py-1.5 text-[10.5px] font-bold text-slate-700 bg-white border-t border-slate-200 outline-none cursor-pointer"
                  >
                    {Object.entries(IMAGE_TYPE_LABELS).map(([k, lbl]) => (
                      <option key={k} value={k}>
                        {lbl}
                      </option>
                    ))}
                  </select>
                </div>
              ))}

              {s.photos.length < 5 && (
                <label className="aspect-square rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#0057FF] bg-slate-50/70 hover:bg-blue-50/30 flex flex-col items-center justify-center gap-1.5 p-3 text-center cursor-pointer transition-colors">
                  <ImagePlus className="w-6 h-6 text-[#0057FF]" />
                  <span className="text-[11px] font-black text-slate-700">
                    إضافة صورة
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400">
                    قطعة / استمارة
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      s.handleAddPhotos(e.target.files);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* ملاحظات عامة */}
          <div>
            <label className="text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 mb-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>ملاحظات إضافية للتجار (اختياري)</span>
            </label>
            <textarea
              rows={2}
              value={s.generalNotes}
              onChange={(e) => s.setGeneralNotes(e.target.value)}
              placeholder="أي تفاصيل إضافية مثل موعد الاستلام المفضل أو اشتراط ضمان محدد..."
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0057FF] outline-none text-xs text-slate-800 resize-none"
            />
          </div>
        </section>

        {/* ================= شريط البث النهائي ================= */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3.5">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <span className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div className="text-right">
              <p className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#0057FF]" />
                <span>
                  جاهز للبث ({s.items.length} أصناف • {s.totalUnitsCount} قطعة)
                </span>
              </p>
              <p className="text-[11px] font-bold text-slate-500">
                ستظهر لك نافذة لمراجعة كل التفاصيل قبل اعتماد البث لجميع التجار
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={s.handleOpenBroadcastModal}
            className="w-full sm:w-auto h-12 px-8 rounded-2xl bg-[#0057FF] hover:bg-blue-700 text-white text-sm font-black inline-flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all active:scale-[0.98] cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>بث الطلب للتجار</span>
          </button>
        </div>
      </main>

      {/* النافذة المنبثقة لمراجعة كل تفاصيل الطلب واعتماد البث لجميع التجار */}
      <RfqBroadcastModal state={s} />
    </div>
  );
}