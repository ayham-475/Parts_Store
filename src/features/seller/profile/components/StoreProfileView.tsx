'use client';

import React, { useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  Check,
  Clock,
  Copy,
  Edit3,
  Globe,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Star,
  Store,
  Truck,
  User,
} from 'lucide-react';
import { parseStoreWorkingHours } from '../../services/sellerProfile.service';
import { CITIES_MAP, StoreOwnerData, StoreProfileData } from '../types';

interface StoreProfileViewProps {
  store: StoreProfileData;
  owner: StoreOwnerData;
  staffRole: string;
  canEdit: boolean;
  onEditClick: () => void;
}

const ROLE_TEXT: Record<string, string> = {
  owner: 'مالك المتجر',
  accountant: 'محاسب المتجر',
  warehouse_manager: 'أمين المستودع',
  picker: 'مُجهّز الطلبات',
};

// غلاف افتراضي هندسي هادئ في حال لم يرفع التاجر صورة غلاف بعد
const DEFAULT_COVER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" preserveAspectRatio="none">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="100%" stop-color="#1E293B"/>
      </linearGradient>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="1200" height="320" fill="url(#g)"/>
    <rect width="1200" height="320" fill="url(#grid)"/>
    <circle cx="180" cy="160" r="140" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="24"/>
    <circle cx="180" cy="160" r="85" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="10"/>
  </svg>`
)}`;

export const StoreProfileView = ({
  store,
  owner,
  staffRole,
  canEdit,
  onEditClick,
}: StoreProfileViewProps) => {
  const [copiedField, setCopiedField] = useState<'link' | 'phone' | null>(null);

  const cityName = CITIES_MAP[Number(store.city_id)] ?? 'صنعاء';
  const workingHours = parseStoreWorkingHours(store.working_hours_json);
  const publicLink = `ghyar.ye/store/${store.slug}`;
  const coverSource = store.cover_url?.trim() || DEFAULT_COVER_SVG;

  const joinedDate = store.created_at
    ? new Date(store.created_at).toLocaleDateString('ar-YE', {
        year: 'numeric',
        month: 'long',
      })
    : 'نوفمبر 2026';

  const handleCopy = (value: string, field: 'link' | 'phone') => {
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  return (
    <div dir="rtl" className="max-w-[1140px] mx-auto space-y-6">
      {/* ==================== القسم الأول: الغلاف كخلفية + الهوية الأساسية ==================== */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        {/* الجزء الأول من السيكشن الأول: صورة الغلاف كخلفية كاملة */}
        <div
          style={{ backgroundImage: `url("${coverSource}")` }}
          className="h-44 sm:h-56 w-full bg-cover bg-center relative bg-slate-900"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/15 to-transparent" />

          {canEdit && (
            <button
              type="button"
              onClick={onEditClick}
              className="absolute top-4 left-4 h-9 px-3.5 rounded-lg bg-white/90 hover:bg-white text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-600" />
              <span>تغيير الغلاف</span>
            </button>
          )}
        </div>

        {/* الجزء السفلي: الشعار المتداخل مع الغلاف + بيانات المتجر الأساسية */}
        <div className="px-5 sm:px-8 pb-6 sm:pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              {/* صورة شعار المتجر */}
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-1.5 border border-slate-200 shadow-sm shrink-0">
                <div className="w-full h-full rounded-xl bg-slate-900 text-white flex items-center justify-center text-3xl font-black overflow-hidden">
                  {store.logo_url ? (
                    <img
                      src={store.logo_url}
                      alt={store.store_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    store.store_name?.trim().charAt(0).toUpperCase() || (
                      <Store className="w-9 h-9" />
                    )
                  )}
                </div>
              </div>

              {/* اسم المتجر والرابط المختصر */}
              <div className="space-y-1 pt-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    {store.store_name}
                  </h1>
                  {store.is_store_verified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] text-xs font-bold">
                      <BadgeCheck className="w-4 h-4" />
                      <span>متجر موثّق</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                  <span dir="ltr" className="font-mono text-slate-600">
                    @{store.slug}
                  </span>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(`https://${publicLink}`, 'link')}
                    className="inline-flex items-center gap-1 text-slate-600 hover:text-[#2563EB] font-semibold cursor-pointer"
                  >
                    {copiedField === 'link' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-600">تم نسخ الرابط</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ رابط المتجر</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* زر تعديل البروفايل */}
            {canEdit && (
              <button
                type="button"
                onClick={onEditClick}
                className="h-10 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
              >
                <Edit3 className="w-4 h-4" />
                <span>تعديل البروفايل</span>
              </button>
            )}
          </div>

          {/* النبذة التعريفية المختصرة */}
          <p className="mt-5 text-sm text-slate-600 leading-relaxed max-w-3xl">
            {store.bio?.trim() ||
              `متجر ${store.store_name} لتوفير قطع غيار السيارات الأصلية والبديلة المعتمدة في ${cityName}، مع ضمان التوافق وسرعة التجهيز للأفراد والورش.`}
          </p>

          {/* شريط المعلومات المختصر */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>
                {cityName} — {store.address_text}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Star className="w-4 h-4 text-slate-700 fill-slate-700" />
              <strong className="text-slate-900">
                {Number(store.trust_score || 5).toFixed(1)}
              </strong>
              <span>تقييم المتجر</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>متوسط الرد {store.avg_response_time || 15} دقيقة</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>انضم في {joinedDate}</span>
            </span>
          </div>
        </div>
      </section>

      {/* ==================== القسم الثاني: تفاصيل البروفايل المنظمة ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* العمود الأيمن: التخصصات ومعلومات التواصل */}
        <div className="lg:col-span-8 space-y-6">
          {/* بطاقة العلامات التجارية المدعومة */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900">
                العلامات التجارية المتخصصة
              </h2>
              <span className="text-xs font-semibold text-slate-400">
                {store.supported_brands.length} علامات
              </span>
            </div>

            {store.supported_brands.length === 0 ? (
              <p className="text-xs text-slate-500">
                لم يتم تحديد علامات تجارية بعد.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {store.supported_brands.map((brand) => (
                  <span
                    key={brand}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold"
                  >
                    {brand}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* بطاقة بيانات التواصل والموقع */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-black text-slate-900">
              معلومات التواصل والموقع
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> رقم واتساب المبيعات
                </span>
                <div className="flex items-center justify-between">
                  <span
                    dir="ltr"
                    className="text-sm font-mono font-bold text-slate-900"
                  >
                    {store.whatsapp_number || '—'}
                  </span>
                  {store.whatsapp_number && (
                    <button
                      type="button"
                      onClick={() => handleCopy(store.whatsapp_number, 'phone')}
                      className="text-[11px] font-semibold text-slate-500 hover:text-[#2563EB] cursor-pointer"
                    >
                      {copiedField === 'phone' ? 'تم النسخ' : 'نسخ'}
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> البريد الإلكتروني
                </span>
                <p
                  dir="ltr"
                  className="text-sm font-medium text-slate-900 truncate text-right"
                >
                  {owner.email || '—'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> المدينة والعنوان
                </span>
                <p className="text-sm font-bold text-slate-900">
                  {cityName} — {store.address_text}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" /> رابط صفحة المتجر
                </span>
                <p
                  dir="ltr"
                  className="text-sm font-mono font-medium text-slate-900 truncate text-right"
                >
                  {publicLink}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* العمود الأيسر: ممثل المتجر وأوقات العمل */}
        <div className="lg:col-span-4 space-y-6">
          {/* بطاقة ممثل المتجر */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-black text-slate-900">
              إدارة المتجر
            </h2>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-black text-base shrink-0">
                {owner.full_name?.trim().charAt(0) || (
                  <User className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {owner.full_name}
                </p>
                <p className="text-xs font-medium text-slate-500">
                  {ROLE_TEXT[staffRole] ?? 'مالك المتجر'}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>توثيق المتجر</span>
                <span className="font-bold text-slate-900">
                  {store.is_store_verified ? 'موثّق ✓' : 'قيد المراجعة'}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>السجل التجاري</span>
                <span className="font-bold text-slate-900">
                  {store.is_business_verified ? 'موثّق ✓' : 'قيد المراجعة'}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>واتساب الأعمال</span>
                <span className="font-bold text-slate-900">
                  {store.is_whatsapp_verified ? 'موثّق ✓' : 'غير موثّق'}
                </span>
              </div>
            </div>
          </section>

          {/* بطاقة أوقات العمل والخدمة */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-3.5 text-xs">
            <h2 className="text-base font-black text-slate-900">
              أوقات العمل والخدمة
            </h2>

            <div className="flex items-start gap-2.5 text-slate-600">
              <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">{workingHours.days}</p>
                <p className="mt-0.5">
                  {workingHours.from} – {workingHours.to}
                  {workingHours.mode === 'double_shift' &&
                  workingHours.eveningFrom
                    ? ` | ${workingHours.eveningFrom} – ${workingHours.eveningTo}`
                    : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-600 pt-2 border-t border-slate-100">
              <Truck className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                {store.delivery_offered
                  ? 'يوفر خدمة التوصيل للطلبات'
                  : 'الاستلام من فرع المتجر'}
              </span>
            </div>

            <div className="flex items-center gap-2.5 text-slate-600 pt-2 border-t border-slate-100">
              <RotateCcw className="w-4 h-4 text-slate-400 shrink-0" />
              <span>مهلة الاسترجاع {store.return_policy_days} أيام</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};