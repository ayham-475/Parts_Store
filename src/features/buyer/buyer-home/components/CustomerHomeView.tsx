'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Car,
  ChevronDown,
  ShieldCheck,
  Truck,
  Package,
  Clock,
  Sparkles,
  Plus,
  ShoppingCart,
  Eye,
  ArrowLeft,
  Wrench,
  Disc,
  Droplets,
  Zap,
  Wind,
  BatteryCharging,
} from 'lucide-react';

interface CustomerHomeViewProps {
  userName: string;
}

const CUSTOMER_CARS = [
  {
    id: 'c1',
    name: 'تويوتا كورولا 2021',
    specs: '1.8L بنزين • وارد خليجي',
    plate: 'صنعاء 44120',
  },
  {
    id: 'c2',
    name: 'تويوتا كامري 2018',
    specs: '2.5L 4-Cylinder • أوتوماتيك',
    plate: 'صنعاء 88310',
  },
];

const QUICK_CATEGORIES = [
  { id: 'brakes', label: 'فحمات وهوبات', icon: Disc, count: '24 قطعة' },
  { id: 'oils', label: 'فلاتر وزيوت', icon: Droplets, count: '18 قطعة' },
  { id: 'ignition', label: 'بواجي وكهرباء', icon: Zap, count: '15 قطعة' },
  { id: 'ac', label: 'فلاتر وتكييف', icon: Wind, count: '12 قطعة' },
  { id: 'battery', label: 'بطاريات وسيور', icon: BatteryCharging, count: '9 قطع' },
];

const RECOMMENDED_FOR_CAR = [
  {
    id: '1001',
    brand: 'TOYOTA GENUINE',
    quality: 'أصلي وكالة OES',
    name: 'طقم فحمات فرامل أمامية سيراميك',
    oem: '04465-02220',
    price: 20700,
    storeName: 'مركز الأمانة للقطع',
    prepTime: 'تجهيز خلال ساعة',
    emoji: '🛞',
  },
  {
    id: '1002',
    brand: 'DENSO JAPAN',
    quality: 'أصلي مصنع OEM',
    name: 'فلتر زيت محرك أصلي طويل العمر',
    oem: '90915-YZZD2',
    price: 5000,
    storeName: 'مؤسسة الياباني الأصلي',
    prepTime: 'تجهيز خلال ساعة',
    emoji: '🛢️',
  },
  {
    id: '1003',
    brand: 'NGK IRIDIUM',
    quality: 'أصلي مصنع OEM',
    name: 'طقم بواجي إشعال ليزر إيريديوم (4 حبات)',
    oem: '90919-01253',
    price: 16500,
    storeName: 'مركز الأمانة للقطع',
    prepTime: 'تجهيز خلال ساعتين',
    emoji: '⚡',
  },
  {
    id: '1004',
    brand: 'BOSCH GERMANY',
    quality: 'بديل ممتاز',
    name: 'فلتر هواء مكيف كربوني مضاد للغبار',
    oem: '87139-YZZ01',
    price: 6500,
    storeName: 'العالمية لقطع الغيار',
    prepTime: 'تجهيز خلال 3 ساعات',
    emoji: '🌬️',
  },
];

export function CustomerHomeView({ userName }: CustomerHomeViewProps) {
  const [selectedCarId, setSelectedCarId] = useState(CUSTOMER_CARS[0].id);
  const [activeCategory, setActiveCategory] = useState('brakes');
  const [searchText, setSearchText] = useState('');

  const activeCar =
    CUSTOMER_CARS.find((c) => c.id === selectedCarId) ?? CUSTOMER_CARS[0];

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-16" dir="rtl">
      {/* ================================================================= */}
      {/* 1. القسم العلوي المدمج للعميل المسجل (Compact Buyer Workspace)    */}
      {/* ================================================================= */}
      <section className="bg-gradient-to-l from-[#051C2C] via-[#092940] to-[#0A1128] text-white pt-6 pb-10 sm:pt-8 sm:pb-12 border-b border-[#0E354F] relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#0057FF]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-5 relative z-10">
          {/* الصف الأول: الترحيب + بطاقة سيارتي من المرآب */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#FBBF24] text-[11px] font-black mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>أهلاً بك، {userName}</span>
              </span>
              <h1 className="text-[22px] sm:text-[28px] font-black leading-tight">
                ابحث عن قطع غيار مضمونة لسيارتك
              </h1>
            </div>

            {/* بطاقة اختيار السيارة النشطة من المرآب */}
            <div className="bg-white/10 backdrop-blur-md border border-sky-400/25 rounded-2xl p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0057FF] text-white flex items-center justify-center shrink-0 shadow">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-[10.5px] font-extrabold text-sky-300">
                    مرآبي (التوافق مفعّل تلقائياً):
                  </span>
                  <div className="relative">
                    <select
                      aria-label="اختر سيارتك"
                      value={selectedCarId}
                      onChange={(e) => setSelectedCarId(e.target.value)}
                      className="appearance-none bg-transparent text-white font-black text-[13.5px] pl-6 outline-none cursor-pointer"
                    >
                      {CUSTOMER_CARS.map((car) => (
                        <option
                          key={car.id}
                          value={car.id}
                          className="text-slate-900 font-bold"
                        >
                          {car.name} — {car.specs}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#FBBF24] absolute left-0 top-1 pointer-events-none" />
                  </div>
                </div>
              </div>

              <Link
                href="/garage"
                className="h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-[#FBBF24] text-[11px] font-black inline-flex items-center justify-center gap-1 shrink-0 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة سيارة</span>
              </Link>
            </div>
          </div>

          {/* الصف الثاني: شريط البحث المخصص + زر طلب تسعيرة */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-9 bg-white rounded-2xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-xl">
              <div className="flex-1 flex items-center gap-2.5 pr-3 pl-2">
                <Search className="w-5 h-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={`ابحث عن قطعة لـ (${activeCar.name}) بالاسم أو رقم القطعة OEM...`}
                  className="w-full h-11 bg-transparent text-[#0F172A] placeholder:text-slate-400 text-[13.5px] font-extrabold outline-none"
                />
              </div>

              <Link
                href="/search"
                className="h-11 px-7 rounded-xl bg-[#0057FF] hover:bg-blue-700 text-white text-[14px] font-black flex items-center justify-center gap-2 shrink-0 transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>عرض القطع المتوافقة</span>
              </Link>
            </div>

            <Link
              href="/rfq"
              className="lg:col-span-3 rounded-2xl bg-gradient-to-l from-[#FBBF24] to-[#F59E0B] hover:from-[#F59E0B] hover:to-[#D97706] text-[#0A1128] px-4 py-3 flex items-center justify-between shadow-lg transition-all"
            >
              <div>
                <span className="block text-[13.5px] font-black">
                  لم تجد قطعتك؟
                </span>
                <span className="block text-[11px] font-extrabold text-amber-950/80">
                  اطلب تسعيرة من التجار الآن
                </span>
              </div>
              <span className="w-9 h-9 rounded-xl bg-black/10 flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5 stroke-[2.5]" />
              </span>
            </Link>
          </div>

          {/* الصف الثالث: شريط التتبع الحي لآخر طلب نشط للعميل */}
          <div className="bg-[#0B2D48]/90 border border-sky-400/25 rounded-2xl p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[12.5px] sm:text-[13.5px] font-black text-white">
                    طلبك الجاري #ORD-2026-1028
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10.5px] font-black">
                    خرج للتوصيل اليوم
                  </span>
                </div>
                <p className="text-[11px] font-bold text-slate-300 mt-0.5">
                  طقم فحمات فرامل أمامية • من مركز الأمانة لقطع الغيار
                </p>
              </div>
            </div>

            <Link
              href="/orders"
              className="h-9 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
            >
              <Package className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>تتبع الشحنة</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. أقسام الصيانة السريعة + القطع المطابقة لسيارة العميل            */}
      {/* ================================================================= */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 mt-7 space-y-8">
        {/* أ) شريط أقسام الصيانة الدورية */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] sm:text-[18px] font-black text-[#0F172A] flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#0057FF]" />
              <span>صيانة سريعة لـ ({activeCar.name})</span>
            </h2>
            <Link
              href="/search"
              className="text-xs font-black text-[#0057FF] hover:underline"
            >
              عرض كل الأقسام ←
            </Link>
          </div>

          <div
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
          >
            {QUICK_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`p-3.5 rounded-2xl border-2 text-right transition-all flex items-center gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0A1128] text-white border-[#0A1128] shadow-md'
                      : 'bg-white text-[#0F172A] border-slate-200/90 hover:border-blue-300'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-[#FBBF24] text-[#0A1128]'
                        : 'bg-blue-50 text-[#0057FF]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[13px] font-black truncate">
                      {cat.label}
                    </span>
                    <span
                      className={`text-[10.5px] font-bold ${
                        isSelected ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      {cat.count} متوفرة
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ب) شبكة القطع المطابقة 100% لسيارة العميل */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-[17px] sm:text-[19px] font-black text-[#0F172A]">
                قطع مطابقة 100% لسيارتك ({activeCar.name})
              </h2>
              <p className="text-xs font-bold text-slate-500 mt-0.5">
                مفحوصة التوافق وجاهزة للتوصيل من متاجر معتمدة
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black self-start">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>ضمان التوافق والاسترجاع</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {RECOMMENDED_FOR_CAR.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col justify-between gap-3 hover:border-blue-300 hover:shadow-lg transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black">
                      ✓ تركب على سيارتك
                    </span>
                    <span className="text-[10px] font-extrabold text-slate-400">
                      {item.quality}
                    </span>
                  </div>

                  <div className="h-28 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-5xl">
                    {item.emoji}
                  </div>

                  <div>
                    <span className="text-[10.5px] font-black text-[#0057FF] uppercase">
                      {item.brand}
                    </span>
                    <h3 className="text-[13.5px] font-black text-[#0F172A] line-clamp-2 mt-0.5 leading-snug">
                      {item.name}
                    </h3>
                    <p
                      dir="ltr"
                      className="text-[11px] font-mono font-bold text-slate-400 text-right mt-1"
                    >
                      OEM: {item.oem}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[18px] font-black text-[#0F172A]">
                        {item.price.toLocaleString()}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500 mr-1">
                        ر.ي
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-emerald-500" />
                      {item.prepTime}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/product/${item.id}`}
                      className="w-10 h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center justify-center shrink-0 transition-colors"
                      title="تفاصيل القطعة ومقارنة التجار"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/cart"
                      className="flex-1 h-10 rounded-xl bg-[#0057FF] hover:bg-blue-700 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>أضف للسلة</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}