'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Search,
  ChevronDown,
  Plus,
  Check,
  Tag,
  Headphones,
  Sparkles,
  X,
  Car,
  Wrench,
  FileText,
  BadgePercent,
} from 'lucide-react';
import { VEHICLE_FILTERS, TRUST_FEATURES } from '../../features/data/landingData';
import { useAuthSession } from '../../Hooks/UseContext/useAuthSession';

export type HeroUserMode = 'guest' | 'customer';

export interface SavedCarOption {
  id: string;
  title: string;
  subtitle: string;
  tag?: string;
}

export interface HeroSearchPayload {
  query: string;
  selectedCar: SavedCarOption | null;
  filters: Record<string, string>;
  mode: HeroUserMode;
}

export interface HeroSearchSectionProps {
  modeOverride?: HeroUserMode;
  savedCars?: SavedCarOption[];
  searchHref?: string;
  rfqHref?: string;
  garageHref?: string;
  onSearchSubmit?: (payload: HeroSearchPayload) => void;
}

const DEFAULT_CUSTOMER_CARS: SavedCarOption[] = [
  {
    id: 'my-car-1',
    title: 'تويوتا كورولا 2021',
    subtitle: '1.8L بنزين • وارد خليجي',
    tag: 'سيارتي الأساسية',
  },
  {
    id: 'my-car-2',
    title: 'تويوتا كامري 2018',
    subtitle: '2.5L 4-Cylinder • أوتوماتيك',
  },
];

const HERO_CONFIG: Record<
  HeroUserMode,
  {
    bgImage: string;
    sectionBg: string;
    desktopGradient: string;
    badgeBg: string;
    badgeDot: string;
    badgeText: string;
    accentText: string;
    accentUnderline: string;
    primaryBtn: string;
    headlineLine1: string;
    headlineLine2: string;
    description: string;
    searchPlaceholder: string;
    carBtnLabel: string;
    carMenuHeader: string;
    garageCtaLabel: string;
    filterDividerLabel: string;
  }
> = {
  guest: {
    bgImage: '/OIP.webp',
    sectionBg: 'bg-[#18181B]',
    desktopGradient: 'from-[#09090B]/35 via-[#18181B]/78 to-[#09090B]/95',
    badgeBg: 'bg-white/10 border-red-500/40 backdrop-blur-md',
    badgeDot: 'bg-[#DC2626] shadow-[0_0_10px_#DC2626]',
    badgeText: 'متجرك المتخصص لقطع غيار السيارات في اليمن',
    accentText: 'text-[#F87171]',
    accentUnderline: 'from-[#DC2626] via-[#EF4444]/60 to-transparent',
    primaryBtn:
      'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-lg shadow-red-600/30',
    headlineLine1: 'كل ما تحتاجه لسيارتك',
    headlineLine2: 'في مكان واحد',
    description:
      'قطع غيار أصلية ومضمونة بأسعار تنافسية وتوصيل سريع إلى صنعاء وجميع المحافظات.',
    searchPlaceholder: 'ابحث باسم القطعة، الرقم التسلسلي، أو رقم الشاصي...',
    carBtnLabel: '',
    carMenuHeader: '',
    garageCtaLabel: '',
    filterDividerLabel: 'أو حدد سيارتك للفلترة المباشرة:',
  },
  customer: {
    bgImage: '/hero-customer.webp',
    sectionBg: 'bg-[#18181B]',
    desktopGradient: 'from-[#09090B]/35 via-[#18181B]/78 to-[#09090B]/95',
    badgeBg: 'bg-white/10 border-red-500/40 backdrop-blur-md',
    badgeDot: 'bg-[#DC2626] shadow-[0_0_10px_#DC2626]',
    badgeText: 'تسوّق بحرّية أو اختر من سياراتك المحفوظة',
    accentText: 'text-[#F87171]',
    accentUnderline: 'from-[#DC2626] via-[#EF4444]/60 to-transparent',
    primaryBtn:
      'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-lg shadow-red-600/30',
    headlineLine1: 'قطعتك المناسبة جاهزة',
    headlineLine2: 'بضمان التوافق والجودة',
    description:
      'ابحث مباشرة عن أي قطعة في المتجر بدون قيود، أو اضغط على زر «البحث بسياراتي» لتصفية القطع المطابقة لمركبتك المحفوظة.',
    searchPlaceholder: 'ابحث عن فحمات، فلاتر، بواجي، أو أي رقم قطعة...',
    carBtnLabel: 'البحث بسياراتي',
    carMenuHeader: 'اختر من سياراتك المحفوظة:',
    garageCtaLabel: 'إدارة سياراتي',
    filterDividerLabel: 'أو حدد أي سيارة للفلترة المباشرة:',
  },
};

export default function HeroSearchSection({
  modeOverride,
  savedCars,
  searchHref = '/search',
  garageHref = '/client/myCars',
  onSearchSubmit,
}: HeroSearchSectionProps) {
  const { role, user } = useAuthSession();

  const resolvedMode: HeroUserMode =
    modeOverride ?? (role === 'customer' ? 'customer' : 'guest');

  const config = HERO_CONFIG[resolvedMode];

  const [imgSrc, setImgSrc] = useState<string>(config.bgImage);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCar, setSelectedCar] = useState<SavedCarOption | null>(null);
  const [isCarMenuOpen, setIsCarMenuOpen] = useState(false);

  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({
    make: 'تويوتا (Toyota)',
    model: 'كامري (Camry)',
    year: '2020 - 2026',
    condition: 'أصلي وكالة',
  });

  const carMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setImgSrc(HERO_CONFIG[resolvedMode].bgImage);
    setSelectedCar(null);
    setIsCarMenuOpen(false);
  }, [resolvedMode]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (carMenuRef.current && !carMenuRef.current.contains(e.target as Node)) {
        setIsCarMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCarMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const availableCars = savedCars ?? DEFAULT_CUSTOMER_CARS;

  const handleFilterChange = (id: string, value: string) => {
    setSelectedFilters((prev) => ({ ...prev, [id]: value }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit?.({
      query: searchQuery.trim(),
      selectedCar,
      filters: selectedFilters,
      mode: resolvedMode,
    });
  };

  return (
    <section
      id="hero"
      dir="rtl"
      className={`relative w-full min-h-[600px] sm:min-h-[660px] lg:min-h-[720px] ${config.sectionBg} overflow-hidden pt-8 pb-20 sm:pt-12 sm:pb-24 lg:py-20 flex items-center transition-colors duration-500`}
    >
      {/* 1. الخلفية المدمجة المتكيفة حسب دور المستخدم */}
      <div className="absolute inset-0 z-0 select-none pointer-events-none">
        <Image
          src={imgSrc}
          alt="منصة غيار لقطع غيار السيارات"
          fill
          priority
          quality={95}
          onError={() => {
            if (imgSrc !== '/OIP.webp') setImgSrc('/OIP.webp');
          }}
          className="object-cover object-[28%_top] sm:object-[20%_center] lg:object-[15%_center] scale-100 lg:scale-[0.96] transition-all duration-700"
        />

        <div className="absolute inset-0 bg-[#041523]/78 md:bg-transparent" />
        <div
          className={`hidden md:block absolute inset-0 bg-gradient-to-r ${config.desktopGradient}`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#041523]/85 via-transparent to-[#041523]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #38BDF8 1px, transparent 1px), linear-gradient(to bottom, #38BDF8 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* 2. المحتوى الرئيسي */}
      <div className="relative z-10 w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* أ. الشارة الترحيبية والعنوان */}
        <div className="flex flex-col items-start text-right mb-7 sm:mb-9 max-w-2xl">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border mb-4 sm:mb-5 shadow-lg backdrop-blur-md ${config.badgeBg}`}
          >
            <span
              className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full animate-pulse ${config.badgeDot}`}
            />
            <span className="text-[11.5px] sm:text-[12.5px] font-extrabold text-sky-100 tracking-wide">
              {user?.full_name && resolvedMode !== 'guest'
                ? `مرحباً ${user.full_name} • ${config.badgeText}`
                : config.badgeText}
            </span>
          </div>

          <h1 className="text-[30px] sm:text-[44px] md:text-[52px] lg:text-[56px] font-black text-white leading-[1.2] tracking-tight drop-shadow-lg">
            {config.headlineLine1}
            <br />
            <span
              className={`relative inline-block ${config.accentText} mt-1.5 sm:mt-2`}
            >
              {config.headlineLine2}
              <span
                className={`absolute -bottom-1.5 sm:-bottom-2 right-0 w-full h-[3px] sm:h-[4px] bg-gradient-to-l ${config.accentUnderline} rounded-full`}
              />
            </span>
          </h1>

          <p className="text-[14px] sm:text-[16px] md:text-[17.5px] font-bold text-slate-200/95 mt-4 sm:mt-6 max-w-xl leading-relaxed drop-shadow">
            {config.description}
          </p>
        </div>

        {/* ب. شريط البحث الهجين (بحث عام حر + زر سيارات اختياري للعميل والورشة) */}
        <form
          onSubmit={handleFormSubmit}
          className="w-full bg-white rounded-2xl p-2 sm:p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.45)] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2 sm:gap-2.5 mb-5 sm:mb-6 border border-zinc-200 transition-all duration-300 focus-within:ring-4 focus-within:ring-[#DC2626]/25 relative z-20"
        >
          <div className="w-full flex-1 flex items-center gap-2.5 sm:gap-3 pr-3 pl-2 sm:pr-4 min-w-0">
            <Search className="w-5 h-5 text-zinc-400 shrink-0" />

            {selectedCar && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-red-50 border border-red-200 text-[#DC2626] text-[11.5px] font-black shrink-0">
                <Car className="w-3.5 h-3.5" />
                <span className="max-w-[130px] sm:max-w-[180px] truncate">
                  {selectedCar.title}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCar(null)}
                  aria-label="إلغاء تحديد السيارة والبحث بشكل عام"
                  className="w-4 h-4 rounded-full bg-red-200/70 hover:bg-[#DC2626] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                selectedCar
                  ? `ابحث عن قطعة لـ (${selectedCar.title})...`
                  : config.searchPlaceholder
              }
              className="w-full h-11 sm:h-12 bg-transparent text-[#0F172A] placeholder:text-slate-400 font-extrabold text-[13.5px] sm:text-[14.5px] focus:outline-none text-right min-w-0"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {resolvedMode === 'customer' && (
              <div ref={carMenuRef} className="relative flex-1 md:flex-initial">
                <button
                  type="button"
                  onClick={() => setIsCarMenuOpen((prev) => !prev)}
                  className={`w-full md:w-auto h-[48px] sm:h-[52px] px-4 rounded-xl border-2 text-[12.5px] sm:text-[13px] font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    selectedCar
                      ? 'bg-[#18181B] border-[#18181B] text-white'
                      : 'bg-zinc-100 hover:bg-red-50 border-zinc-200 hover:border-[#DC2626] text-[#18181B]'
                  }`}
                >
                  <Car className={`w-4 h-4 shrink-0 ${selectedCar ? 'text-[#F87171]' : 'text-[#DC2626]'}`} />
                  <span>{config.carBtnLabel}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      isCarMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isCarMenuOpen && (
                  <div className="absolute left-0 right-0 md:right-auto mt-2 w-full md:w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-black text-slate-500">
                        {config.carMenuHeader}
                      </span>
                      {selectedCar && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCar(null);
                            setIsCarMenuOpen(false);
                          }}
                          className="text-[10.5px] font-black text-rose-600 hover:underline cursor-pointer"
                        >
                          بحث عام بدون سيارة
                        </button>
                      )}
                    </div>

                    <div className="py-1 space-y-1 max-h-60 overflow-y-auto">
                      {availableCars.map((car) => {
                        const isChosen = selectedCar?.id === car.id;
                        return (
                          <button
                            key={car.id}
                            type="button"
                            onClick={() => {
                              setSelectedCar(car);
                              setIsCarMenuOpen(false);
                            }}
                            className={`w-full text-right px-3 py-2.5 rounded-xl transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                              isChosen
                                ? 'bg-blue-50 text-[#0057FF]'
                                : 'hover:bg-slate-50 text-slate-800'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-black truncate">
                                  {car.title}
                                </span>
                                {car.tag && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9.5px] font-black">
                                    {car.tag}
                                  </span>
                                )}
                              </div>
                              <span className="block text-[10.5px] font-bold text-slate-400 mt-0.5 truncate">
                                {car.subtitle}
                              </span>
                            </div>
                            {isChosen && (
                              <Check className="w-4 h-4 text-[#0057FF] shrink-0 stroke-[2.5]" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <Link
                      href={garageHref}
                      className="mt-1 pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-[11.5px] font-black text-[#0057FF] transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{config.garageCtaLabel}</span>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {onSearchSubmit ? (
              <button
                type="submit"
                className={`h-[48px] sm:h-[52px] px-6 sm:px-9 rounded-xl font-black text-[14.5px] sm:text-[15.5px] flex items-center justify-center gap-2 shrink-0 shadow-lg transition-all cursor-pointer active:scale-[0.98] ${config.primaryBtn}`}
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
                <span>ابحث الآن</span>
              </button>
            ) : (
              <Link
                href={searchHref}
                className={`h-[48px] sm:h-[52px] px-6 sm:px-9 rounded-xl font-black text-[14.5px] sm:text-[15.5px] flex items-center justify-center gap-2 shrink-0 shadow-lg transition-all active:scale-[0.98] ${config.primaryBtn}`}
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
                <span>ابحث الآن</span>
              </Link>
            )}
          </div>
        </form>

        {/* ج. فاصل التحديد المباشر للسيارة */}
        <div className="flex items-center gap-3 sm:gap-4 mb-3.5 sm:mb-4">
          <span className="text-[12.5px] sm:text-[13.5px] font-black text-zinc-200 shrink-0 drop-shadow-md flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#F87171]" />
            {config.filterDividerLabel}
          </span>
          <div className="flex-1 border-b border-dashed border-white/25" />
        </div>

        {/* د. شبكة فلاتر المركبة + الزر الإجرائي المتكيف */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5 mb-6 sm:mb-8">
          {VEHICLE_FILTERS.map((filter) => (
            <div
              key={filter.id}
              className="relative bg-white rounded-xl px-3 sm:px-4 py-2.5 shadow-lg border border-zinc-200 flex flex-col justify-center hover:border-[#DC2626] hover:-translate-y-0.5 transition-all duration-200 group"
            >
              <div className="flex items-center justify-between text-[10.5px] sm:text-[11px] font-extrabold text-zinc-500 mb-1">
                <div className="flex items-center gap-1.5">
                  {filter.id === 'make' && (
                    <span className="w-3 h-2 sm:w-3.5 sm:h-2.5 rounded-sm bg-[#DC2626] inline-block" />
                  )}
                  {filter.id === 'model' && (
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border-2 border-[#18181B] inline-block" />
                  )}
                  {filter.id === 'year' && (
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-sm border-2 border-[#F59E0B] inline-block" />
                  )}
                  {filter.id === 'condition' && (
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#16A34A] inline-block" />
                  )}
                  <span>{filter.label}</span>
                </div>
              </div>

              <div className="relative flex items-center justify-between">
                <select
                  aria-label={filter.label}
                  value={selectedFilters[filter.id]}
                  onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                  className="w-full appearance-none bg-transparent text-[#18181B] font-black text-[12.5px] sm:text-[13.5px] focus:outline-none cursor-pointer pr-0 pl-5 text-right truncate"
                >
                  {filter.options.map((opt) => (
                    <option
                      key={opt}
                      value={opt}
                      className="font-bold text-[#18181B]"
                    >
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-zinc-400 group-hover:text-[#DC2626] transition-colors pointer-events-none absolute left-0 shrink-0" />
              </div>
            </div>
          ))}

          <Link
            href="#products"
            className="col-span-2 md:col-span-4 lg:col-span-1 min-h-[54px] sm:min-h-[62px] rounded-xl bg-[#18181B] hover:bg-[#DC2626] border border-zinc-700 hover:border-[#DC2626] px-4 py-2.5 shadow-lg flex items-center justify-between text-white hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 group"
          >
            <div className="flex flex-col text-right flex-1 ml-2">
              <span className="text-[13.5px] sm:text-[14px] font-black leading-tight text-white">
                تصفح المنتجات
              </span>
              <span className="text-[11px] font-bold text-zinc-300 group-hover:text-red-100 mt-0.5">
                شاهد جميع قطع الغيار المتوفرة
              </span>
            </div>
            <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center group-hover:scale-110 transition-all shrink-0">
              <Plus className="w-4 h-4 stroke-[3]" />
            </span>
          </Link>
        </div>

        {/* هـ. شريط المزايا والموثوقية */}
        <div className="w-full bg-zinc-900/90 border border-white/15 rounded-2xl p-3.5 sm:py-4 sm:px-6 backdrop-blur-xl shadow-2xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:divide-x lg:divide-x-reverse lg:divide-white/10">
            {TRUST_FEATURES.map((feat) => (
              <div
                key={feat.id}
                className="flex items-center justify-start sm:justify-center gap-2.5 sm:gap-3 bg-white/[0.04] lg:bg-transparent p-2 sm:p-0 rounded-xl"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-zinc-800 border border-white/15 flex items-center justify-center shrink-0 shadow-inner">
                  {feat.iconType === 'verified' && (
                    <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#16A34A] stroke-[2.5]" />
                  )}
                  {feat.iconType === 'compare' && (
                    <Tag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F87171]" />
                    )}
                    {feat.iconType === 'delivery' && (
                      <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border-2 border-dashed border-amber-400 block" />
                    )}
                    {feat.iconType === 'support' && (
                      <Headphones className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F87171]" />
                    )}
                  </div>
                  <span className="text-[12px] sm:text-[13.5px] font-extrabold text-zinc-100 leading-snug">
                    {feat.title}
                  </span>
                </div>
              ))}
            </div>
        </div>
      </div>
    </section>
  );
}