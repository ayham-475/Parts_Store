'use client';

import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Clock,
  Truck,
  Building2,
  Plus,
  X,
  Search,
  Navigation,
  ChevronDown,
  AlertCircle,
  Crosshair,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { useRegisterstore } from '../hooks/useRegisterStore';

interface StepProps {
  onNext: () => void;
  onPrev: () => void;
}

interface CityItem {
  id: number;
  name: string;
  defaultLat: number;
  defaultLng: number;
  defaultRegions: string[];
}

interface RegionItem {
  id: number;
  name: string;
  active: boolean;
}

interface WorkingHoursState {
  mode: 'split_shift' | 'single_shift';
  days: string;
  from: string;
  to: string;
  shift2_from: string;
  shift2_to: string;
}

interface StepThreeErrors {
  city_id?: string;
  address_text?: string;
  location?: string;
  regions?: string;
  working_hours?: string;
}

// قائمة المدن مع إحداثياتها وأحيائها الافتراضية (تُستبدل لاحقاً بـ GET /api/v1/cities)
const CITIES: CityItem[] = [
  {
    id: 1,
    name: 'صنعاء',
    defaultLat: 15.3694,
    defaultLng: 44.191,
    defaultRegions: ['أمانة العاصمة', 'السبعين', 'حدة', 'شارع الستين', 'الحصبة', 'شميلة'],
  },
  {
    id: 2,
    name: 'عدن',
    defaultLat: 12.7855,
    defaultLng: 45.0187,
    defaultRegions: ['المنصورة', 'كريتر', 'الشيخ عثمان', 'خور مكسر', 'المعلا'],
  },
  {
    id: 3,
    name: 'تعز',
    defaultLat: 13.5779,
    defaultLng: 44.0178,
    defaultRegions: ['القاهرة', 'المظفر', 'صالة', 'الحوبان'],
  },
  {
    id: 4,
    name: 'حضرموت',
    defaultLat: 14.5425,
    defaultLng: 49.1242,
    defaultRegions: ['المكلا', 'فوة', 'الشحر', 'سيئون'],
  },
];

const DEFAULT_WORKING_HOURS: WorkingHoursState = {
  mode: 'split_shift',
  days: 'السبت - الخميس',
  from: '08:00',
  to: '13:00',
  shift2_from: '16:00',
  shift2_to: '21:30',
};

const parseInitialWorkingHours = (raw?: string): WorkingHoursState => {
  if (!raw) return DEFAULT_WORKING_HOURS;
  try {
    const parsed = JSON.parse(raw);
    return {
      mode: parsed.mode === 'single_shift' ? 'single_shift' : 'split_shift',
      days: parsed.days || DEFAULT_WORKING_HOURS.days,
      from: parsed.from && /^\d{2}:\d{2}$/.test(parsed.from) ? parsed.from : DEFAULT_WORKING_HOURS.from,
      to: parsed.to && /^\d{2}:\d{2}$/.test(parsed.to) ? parsed.to : DEFAULT_WORKING_HOURS.to,
      shift2_from:
        parsed.shift2_from && /^\d{2}:\d{2}$/.test(parsed.shift2_from)
          ? parsed.shift2_from
          : DEFAULT_WORKING_HOURS.shift2_from,
      shift2_to:
        parsed.shift2_to && /^\d{2}:\d{2}$/.test(parsed.shift2_to)
          ? parsed.shift2_to
          : DEFAULT_WORKING_HOURS.shift2_to,
    };
  } catch {
    return DEFAULT_WORKING_HOURS;
  }
};

const buildRegionsForCity = (cityId?: number): RegionItem[] => {
  const city = CITIES.find((c) => c.id === cityId) || CITIES[0];
  return city.defaultRegions.map((name, idx) => ({
    id: idx + 1,
    name,
    active: idx < 3,
  }));
};

export const StepThreeDelivery = ({ onNext, onPrev }: StepProps) => {
  const { formDatastore, handleChangestore } = useRegisterstore();

  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [mapSearch, setMapSearch] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const selectedCity = CITIES.find((c) => c.id === formDatastore.city_id);

  // إحداثيات مؤقتة داخل نافذة الخريطة قبل التأكيد
  const [draftCoords, setDraftCoords] = useState<{ lat: number; lng: number }>({
    lat: formDatastore.latitude || selectedCity?.defaultLat || CITIES[0].defaultLat,
    lng: formDatastore.longitude || selectedCity?.defaultLng || CITIES[0].defaultLng,
  });

  // مناطق التوصيل تتحدث تلقائياً حسب المدينة المختارة
  const [regions, setRegions] = useState<RegionItem[]>(() =>
    buildRegionsForCity(formDatastore.city_id)
  );
  const [isAddingRegion, setIsAddingRegion] = useState(false);
  const [newRegionName, setNewRegionName] = useState('');
  const [regionInputError, setRegionInputError] = useState<string | null>(null);

  // التهيئة المباشرة لأوقات العمل تمنع مشكلة الكتابة فوق البيانات عند الرجوع للخطوة
  const [workingHours, setWorkingHours] = useState<WorkingHoursState>(() =>
    parseInitialWorkingHours(formDatastore.working_hours_json)
  );

  const [fieldErrors, setFieldErrors] = useState<StepThreeErrors>({});
  const [formBannerError, setFormBannerError] = useState<string | null>(null);

  // مزامنة أوقات العمل مع formDatastore بصيغة JSON منظمة
  useEffect(() => {
    const payload =
      workingHours.mode === 'split_shift'
        ? {
            mode: workingHours.mode,
            days: workingHours.days,
            from: workingHours.from,
            to: workingHours.to,
            shift2_from: workingHours.shift2_from,
            shift2_to: workingHours.shift2_to,
          }
        : {
            mode: workingHours.mode,
            days: workingHours.days,
            from: workingHours.from,
            to: workingHours.to,
          };

    handleChangestore('working_hours_json', JSON.stringify(payload));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workingHours]);

  // إغلاق نافذة الخريطة بزر Escape
  useEffect(() => {
    if (!isMapModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMapModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMapModalOpen]);

  const clearError = (field: keyof StepThreeErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formBannerError) setFormBannerError(null);
  };

  const handleCityChange = (cityId: number) => {
    handleChangestore('city_id', cityId);
    clearError('city_id');
    clearError('regions');
    setRegions(buildRegionsForCity(cityId));

    const city = CITIES.find((c) => c.id === cityId);
    if (city) {
      setDraftCoords({ lat: city.defaultLat, lng: city.defaultLng });
    }
  };

  const toggleRegion = (id: number) => {
    setRegions((prev) => {
      const updated = prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r));
      if (updated.some((r) => r.active)) clearError('regions');
      return updated;
    });
  };

  const handleAddCustomRegion = () => {
    const cleaned = newRegionName.trim();
    if (cleaned.length < 2) {
      setRegionInputError('أدخل اسم الحي أو المنطقة بشكل صحيح (حرفان على الأقل).');
      return;
    }
    if (regions.some((r) => r.name.toLowerCase() === cleaned.toLowerCase())) {
      setRegionInputError('هذه المنطقة مضافة بالفعل في القائمة.');
      return;
    }

    setRegions((prev) => [
      ...prev,
      { id: Date.now(), name: cleaned, active: true },
    ]);
    setNewRegionName('');
    setRegionInputError(null);
    setIsAddingRegion(false);
    clearError('regions');
  };

  const handleOpenMapModal = () => {
    setGeoError(null);
    const city = CITIES.find((c) => c.id === formDatastore.city_id) || CITIES[0];
    setDraftCoords({
      lat: formDatastore.latitude || city.defaultLat,
      lng: formDatastore.longitude || city.defaultLng,
    });
    setIsMapModalOpen(true);
  };

  // قراءة الموقع الجغرافي الحقيقي من المتصفح مع تغذية راجعة واضحة لكل خطأ
  const handleDetectCurrentLocation = () => {
    setGeoError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError('متصفحك لا يدعم تحديد الموقع التلقائي؛ يمكنك الاعتماد على إحداثيات المدينة.');
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setDraftCoords({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        });
        setGeoLoading(false);
      },
      (err) => {
        setGeoLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError('تم رفض صلاحية الوصول للموقع. اسمح للمتصفح بالوصول للموقع أو اضغط "تأكيد" لاعتماد مركز المدينة.');
        } else if (err.code === err.TIMEOUT) {
          setGeoError('انتهت مهلة قراءة GPS بسبب بطء الإشارة؛ حاول مجدداً.');
        } else {
          setGeoError('تعذر قراءة إحداثياتك حالياً؛ يمكنك المحاولة مجدداً أو حفظ موقع المدينة.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleConfirmMap = () => {
    handleChangestore('latitude', draftCoords.lat);
    handleChangestore('longitude', draftCoords.lng);
    clearError('location');
    setIsMapModalOpen(false);
  };

  const updateWorkingHours = (patch: Partial<WorkingHoursState>) => {
    setWorkingHours((prev) => ({ ...prev, ...patch }));
    clearError('working_hours');
  };

  const validateStep = (): boolean => {
    const errors: StepThreeErrors = {};

    if (!formDatastore.city_id) {
      errors.city_id = 'يرجى اختيار المدينة الأساسية لتواجد المستودع.';
    }

    const cleanAddress = (formDatastore.address_text || '').trim();
    if (cleanAddress.length < 5) {
      errors.address_text =
        'أدخل العنوان التفصيلي وأقرب معلم (5 أحرف على الأقل) لتوجيه العملاء والمناديب بدقة.';
    }

    if (!formDatastore.latitude || !formDatastore.longitude) {
      errors.location = 'يرجى تحديد موقع المستودع على الخريطة قبل المتابعة.';
    }

    if (formDatastore.delivery_offered && !regions.some((r) => r.active)) {
      errors.regions =
        'فعّلت خدمة التوصيل؛ يرجى تفعيل منطقة توصيل واحدة على الأقل أو إيقاف خيار التوصيل.';
    }

    // التحقق المنطقي من أوقات الدوام
    if (workingHours.from >= workingHours.to) {
      errors.working_hours =
        workingHours.mode === 'split_shift'
          ? 'وقت نهاية الفترة الصباحية يجب أن يكون بعد وقت البداية.'
          : 'وقت إغلاق المتجر يجب أن يكون بعد وقت الفتح.';
    } else if (workingHours.mode === 'split_shift') {
      if (workingHours.shift2_from <= workingHours.to) {
        errors.working_hours =
          'بداية الفترة المسائية يجب أن تكون بعد نهاية الفترة الصباحية.';
      } else if (workingHours.shift2_from >= workingHours.shift2_to) {
        errors.working_hours =
          'وقت نهاية الفترة المسائية يجب أن يكون بعد وقت بدايتها.';
      }
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormBannerError('يرجى استكمال وتصحيح الحقول المحددة باللون الأحمر قبل المتابعة.');
      return false;
    }

    setFormBannerError(null);
    return true;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateStep()) return;
    onNext();
  };

  const activeRegionsCount = regions.filter((r) => r.active).length;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      <div className="text-center mb-8">
        <h1 className="text-[22px] font-black text-[#0F172A] mb-2">
          الخدمات اللوجستية وساعات العمل
        </h1>
        <p className="text-[13px] font-bold text-slate-500">
          حدد الموقع الجغرافي للمستودع ومناطق التوصيل المدعومة
        </p>
      </div>

      {/* بانر التغذية الراجعة للأخطاء */}
      {formBannerError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 p-3.5 flex items-start gap-2.5 animate-in fade-in duration-200"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-[12px] font-bold text-red-700 leading-relaxed">
            {formBannerError}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8" noValidate>
        {/* القسم الأول: موقع المستودع */}
        <div className="space-y-4">
          {/* المدينة الأساسية */}
          <div>
            <label className="block text-[13px] font-extrabold text-[#0F172A] mb-2">
              المدينة الأساسية لتواجد المستودع{' '}
              <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute right-4 top-4 w-5 h-5 text-slate-400" />
              <select
                value={formDatastore.city_id || ''}
                onChange={(e) => handleCityChange(Number(e.target.value))}
                aria-invalid={Boolean(fieldErrors.city_id)}
                className={`w-full h-[54px] pr-11 pl-10 bg-[#F8FAFC] border rounded-xl text-[14px] font-black text-[#0F172A] outline-none appearance-none cursor-pointer transition-colors focus:bg-white ${
                  fieldErrors.city_id
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-[#0057FF]'
                }`}
              >
                <option value="" disabled>
                  اختر المدينة...
                </option>
                {CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute left-4 top-4 w-5 h-5 text-slate-400" />
            </div>
            {fieldErrors.city_id && (
              <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                {fieldErrors.city_id}
              </p>
            )}
          </div>

          {/* العنوان التفصيلي (stores.address_text) */}
          <div>
            <label className="block text-[13px] font-extrabold text-[#0F172A] mb-2">
              العنوان التفصيلي للمحل / المستودع{' '}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formDatastore.address_text || ''}
              onChange={(e) => {
                handleChangestore('address_text', e.target.value);
                clearError('address_text');
              }}
              placeholder="مثال: شارع الستين الجنوبي - جوار جولة المصباحي - عمارة الأمل"
              aria-invalid={Boolean(fieldErrors.address_text)}
              className={`w-full h-[52px] px-4 bg-[#F8FAFC] border rounded-xl text-[13px] font-black text-[#0F172A] outline-none transition-colors focus:bg-white ${
                fieldErrors.address_text
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-200 focus:border-[#0057FF]'
              }`}
            />
            {fieldErrors.address_text && (
              <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                {fieldErrors.address_text}
              </p>
            )}
          </div>

          {/* إحداثيات المستودع */}
          <div>
            <div
              className={`bg-white border-[2px] rounded-xl p-3.5 flex justify-between items-center transition-colors ${
                fieldErrors.location
                  ? 'border-red-400 bg-red-50/30'
                  : formDatastore.latitude
                    ? 'border-green-500 shadow-[0_0_0_4px_rgba(34,197,94,0.05)]'
                    : 'border-[#0057FF] shadow-[0_0_0_4px_rgba(0,87,255,0.05)]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    fieldErrors.location
                      ? 'bg-red-100'
                      : formDatastore.latitude
                        ? 'bg-green-100'
                        : 'bg-blue-100'
                  }`}
                >
                  <MapPin
                    className={`w-4 h-4 ${
                      fieldErrors.location
                        ? 'text-red-600'
                        : formDatastore.latitude
                          ? 'text-green-600'
                          : 'text-[#0057FF]'
                    }`}
                  />
                </div>
                <div>
                  <span className="block text-[12px] font-black text-[#0F172A]">
                    إحداثيات المستودع <span className="text-red-500">*</span>
                  </span>
                  <span
                    className="block text-[11px] font-bold text-slate-500"
                    dir="ltr"
                  >
                    {formDatastore.latitude && formDatastore.longitude
                      ? `${formDatastore.latitude}° N, ${formDatastore.longitude}° E`
                      : 'لم يتم التحديد بعد'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleOpenMapModal}
                className={`${
                  formDatastore.latitude
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-[#0057FF] hover:bg-blue-700'
                } text-white px-4 py-2 rounded-lg text-[11px] font-black transition-colors shadow-sm cursor-pointer`}
              >
                {formDatastore.latitude ? 'تعديل الموقع' : 'تحديد على الخريطة'}
              </button>
            </div>
            {fieldErrors.location && (
              <p role="alert" className="mt-1.5 text-[11px] font-bold text-red-600">
                {fieldErrors.location}
              </p>
            )}
          </div>
        </div>

        <div className="h-px w-full bg-slate-200" />

        {/* القسم الثاني: التوصيل للعملاء */}
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                <Truck
                  className={`w-5 h-5 ${
                    formDatastore.delivery_offered
                      ? 'text-[#0057FF]'
                      : 'text-slate-500'
                  }`}
                />
              </div>
              <div>
                <p className="text-[13px] font-black text-[#0F172A] mb-0.5">
                  هل تقدم خدمة التوصيل للعملاء؟
                </p>
                <p className="text-[11px] font-bold text-slate-500">
                  بمركبات المتجر أو عبر مناديب مستقلين
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(formDatastore.delivery_offered)}
              aria-label="تفعيل خدمة التوصيل للعملاء"
              onClick={() => {
                handleChangestore(
                  'delivery_offered',
                  !formDatastore.delivery_offered
                );
                clearError('regions');
              }}
              className={`w-12 h-6 rounded-full p-1 transition-all cursor-pointer flex items-center shrink-0 ${
                formDatastore.delivery_offered
                  ? 'bg-[#0057FF] justify-end'
                  : 'bg-slate-300 justify-start'
              }`}
            >
              <div className="w-4 h-4 bg-white rounded-full shadow-md" />
            </button>
          </div>

          {/* مناطق التوصيل (تظهر فقط إذا وافق على التوصيل وتتطابق مع المدينة المختارة) */}
          {formDatastore.delivery_offered && (
            <div
              className={`animate-in fade-in slide-in-from-top-2 duration-300 bg-[#F8FAFC] border rounded-xl p-4 ${
                fieldErrors.regions ? 'border-red-300' : 'border-slate-200'
              }`}
            >
              <div className="flex justify-between items-center gap-2 mb-4">
                <div>
                  <label className="block text-[13px] font-extrabold text-[#0F172A]">
                    مناطق التوصيل المدعومة ({activeRegionsCount})
                  </label>
                  <span className="text-[11px] font-bold text-slate-500">
                    حدد الأحياء التي يمكنك التوصيل إليها في{' '}
                    {selectedCity?.name || 'المدينة المحددة'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingRegion((prev) => !prev);
                    setRegionInputError(null);
                  }}
                  className="flex items-center gap-1 bg-white border border-slate-300 text-[#0F172A] px-3 py-1.5 rounded-lg text-[11px] font-black hover:bg-slate-50 transition-colors shadow-sm cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  إضافة منطقة
                </button>
              </div>

              {/* حقل إضافة منطقة مخصصة */}
              {isAddingRegion && (
                <div className="mb-4 p-3 bg-white border border-blue-200 rounded-xl space-y-2 animate-in fade-in duration-200">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newRegionName}
                      onChange={(e) => {
                        setNewRegionName(e.target.value);
                        if (regionInputError) setRegionInputError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomRegion();
                        }
                      }}
                      placeholder="اكتب اسم الحي أو المنطقة..."
                      className="flex-1 h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-bold text-[#0F172A] outline-none focus:border-[#0057FF]"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomRegion}
                      className="px-4 h-10 bg-[#0057FF] hover:bg-blue-700 text-white rounded-lg text-[12px] font-black cursor-pointer"
                    >
                      إضافة
                    </button>
                  </div>
                  {regionInputError && (
                    <p className="text-[11px] font-bold text-red-600">
                      {regionInputError}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-2.5">
                {regions.map((region) => (
                  <button
                    key={region.id}
                    type="button"
                    role="switch"
                    aria-checked={region.active}
                    onClick={() => toggleRegion(region.id)}
                    className={`w-full flex justify-between items-center px-4 py-3 border rounded-xl bg-white cursor-pointer transition-all ${
                      region.active
                        ? 'border-[#0057FF] shadow-sm'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`text-[13px] font-black ${
                        region.active ? 'text-[#0057FF]' : 'text-[#0F172A]'
                      }`}
                    >
                      {region.name}
                    </span>
                    <div
                      className={`w-11 h-6 rounded-full p-1 transition-all flex items-center ${
                        region.active
                          ? 'bg-[#0057FF] justify-end'
                          : 'bg-slate-200 justify-start'
                      }`}
                    >
                      <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                    </div>
                  </button>
                ))}
              </div>

              {fieldErrors.regions && (
                <p role="alert" className="mt-2.5 text-[11px] font-bold text-red-600">
                  {fieldErrors.regions}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="h-px w-full bg-slate-200" />

        {/* القسم الثالث: ساعات العمل (يدعم نظام الفترتين والدوام المتواصل) */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-[13px] font-extrabold text-[#0F172A]">
              <Clock className="w-4 h-4 text-[#0057FF]" />
              أوقات دوام المنشأة
            </label>

            <div className="flex bg-slate-100 p-1 rounded-lg text-[11px] font-black">
              <button
                type="button"
                onClick={() => updateWorkingHours({ mode: 'split_shift' })}
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                  workingHours.mode === 'split_shift'
                    ? 'bg-white text-[#0057FF] shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                فترتان (صباحي ومسائي)
              </button>
              <button
                type="button"
                onClick={() => updateWorkingHours({ mode: 'single_shift' })}
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                  workingHours.mode === 'single_shift'
                    ? 'bg-white text-[#0057FF] shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                دوام متواصل
              </button>
            </div>
          </div>

          {/* أيام العمل */}
          <div>
            <span className="block text-[11px] font-bold text-slate-500 mb-1.5">
              أيام العمل
            </span>
            <div className="relative">
              <select
                value={workingHours.days}
                onChange={(e) => updateWorkingHours({ days: e.target.value })}
                className="w-full h-[46px] pr-4 pl-10 bg-[#F8FAFC] border border-slate-200 rounded-xl text-[13px] font-black text-[#0F172A] outline-none appearance-none cursor-pointer focus:border-[#0057FF]"
              >
                <option value="السبت - الخميس">السبت - الخميس (الجمعة إجازة)</option>
                <option value="السبت - الخميس (الجمعة مسائي)">
                  السبت - الخميس (والجمعة فترة مسائية)
                </option>
                <option value="طوال أيام الأسبوع">طوال أيام الأسبوع</option>
              </select>
              <ChevronDown className="pointer-events-none absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
            </div>
          </div>

          {/* الفترة الأولى / الدوام المتواصل */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-[11px] font-bold text-slate-500 mb-1.5">
                {workingHours.mode === 'split_shift'
                  ? 'الفترة الصباحية: من'
                  : 'وقت الفتح'}
              </span>
              <input
                type="time"
                dir="ltr"
                value={workingHours.from}
                onChange={(e) => updateWorkingHours({ from: e.target.value })}
                className="w-full h-[46px] px-3 bg-[#F8FAFC] border border-slate-200 rounded-xl text-[13px] font-black text-[#0F172A] outline-none focus:border-[#0057FF]"
              />
            </div>
            <div>
              <span className="block text-[11px] font-bold text-slate-500 mb-1.5">
                {workingHours.mode === 'split_shift' ? 'إلى' : 'وقت الإغلاق'}
              </span>
              <input
                type="time"
                dir="ltr"
                value={workingHours.to}
                onChange={(e) => updateWorkingHours({ to: e.target.value })}
                className="w-full h-[46px] px-3 bg-[#F8FAFC] border border-slate-200 rounded-xl text-[13px] font-black text-[#0F172A] outline-none focus:border-[#0057FF]"
              />
            </div>
          </div>

          {/* الفترة المسائية (تظهر فقط في نظام الفترتين) */}
          {workingHours.mode === 'split_shift' && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="block text-[11px] font-bold text-slate-500 mb-1.5">
                  الفترة المسائية: من
                </span>
                <input
                  type="time"
                  dir="ltr"
                  value={workingHours.shift2_from}
                  onChange={(e) =>
                    updateWorkingHours({ shift2_from: e.target.value })
                  }
                  className="w-full h-[46px] px-3 bg-[#F8FAFC] border border-slate-200 rounded-xl text-[13px] font-black text-[#0F172A] outline-none focus:border-[#0057FF]"
                />
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-500 mb-1.5">
                  إلى
                </span>
                <input
                  type="time"
                  dir="ltr"
                  value={workingHours.shift2_to}
                  onChange={(e) =>
                    updateWorkingHours({ shift2_to: e.target.value })
                  }
                  className="w-full h-[46px] px-3 bg-[#F8FAFC] border border-slate-200 rounded-xl text-[13px] font-black text-[#0F172A] outline-none focus:border-[#0057FF]"
                />
              </div>
            </div>
          )}

          {fieldErrors.working_hours && (
            <p role="alert" className="text-[11px] font-bold text-red-600">
              {fieldErrors.working_hours}
            </p>
          )}
        </div>

        {/* أزرار التنقل */}
        <div className="flex gap-3 mt-8">
          <button
            type="submit"
            className="flex-[2] bg-[#0057FF] hover:bg-blue-700 text-white h-[54px] rounded-xl text-[15px] font-black transition-colors shadow-md shadow-blue-500/20 active:scale-[0.98] cursor-pointer"
          >
            التالي: التوثيق القانوني والمالي
          </button>
          <button
            type="button"
            onClick={onPrev}
            className="flex-1 bg-[#F1F5F9] hover:bg-slate-200 text-[#0F172A] h-[54px] rounded-xl text-[15px] font-black transition-colors cursor-pointer"
          >
            السابق
          </button>
        </div>
      </form>

      {/* النافذة المنبثقة للخريطة */}
      {isMapModalOpen && (
        <div
          onClick={() => setIsMapModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-[420px] rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <h3 className="text-[15px] font-black text-[#0F172A]">
                تحديد موقع المستودع ({selectedCity?.name || 'اليمن'})
              </h3>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setIsMapModalOpen(false)}
                className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div className="relative">
                <input
                  type="text"
                  value={mapSearch}
                  onChange={(e) => setMapSearch(e.target.value)}
                  placeholder="ابحث عن اسم شارع أو حي..."
                  className="w-full h-[46px] pr-10 pl-4 bg-[#F8FAFC] border border-slate-200 rounded-xl text-[13px] font-black text-[#0F172A] outline-none focus:border-[#0057FF]"
                />
                <Search className="pointer-events-none absolute right-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>

              {geoError && (
                <div
                  role="alert"
                  className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] font-bold text-amber-800 leading-relaxed"
                >
                  {geoError}
                </div>
              )}

              <div className="w-full h-[220px] bg-slate-100 rounded-xl border border-slate-200 flex flex-col items-center justify-center relative overflow-hidden p-4 text-center">
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
                    backgroundSize: '16px 16px',
                  }}
                />
                <Navigation className="w-8 h-8 text-[#0057FF] mb-2 z-10" />
                <span className="text-[12px] font-black text-slate-600 z-10">
                  الإحداثيات الجاهزة للحفظ
                </span>
                <span
                  dir="ltr"
                  className="mt-1 px-3 py-1 rounded-full bg-white border border-slate-200 text-[12px] font-black text-[#0F172A] z-10 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                  {draftCoords.lat}, {draftCoords.lng}
                </span>

                <button
                  type="button"
                  disabled={geoLoading}
                  onClick={handleDetectCurrentLocation}
                  className="mt-3 z-10 flex items-center gap-1.5 bg-white hover:bg-blue-50 border border-blue-200 text-[#0057FF] px-3.5 py-2 rounded-lg text-[11px] font-black shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                >
                  {geoLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      جاري قراءة GPS...
                    </>
                  ) : (
                    <>
                      <Crosshair className="w-3.5 h-3.5" />
                      التقاط موقعي الحالي تلقائياً (GPS)
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50">
              <button
                type="button"
                onClick={handleConfirmMap}
                className="w-full h-[46px] bg-[#0057FF] hover:bg-blue-700 text-white rounded-xl text-[14px] font-black transition-colors shadow-md shadow-blue-500/20 active:scale-[0.98] cursor-pointer"
              >
                تأكيد وحفظ الموقع
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};