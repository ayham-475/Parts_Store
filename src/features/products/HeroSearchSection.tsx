'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Sparkles,
  ShieldCheck,
  Truck,
  BadgePercent,
  Headphones,
  Ruler,
  Plus,
  ChevronDown,
  Building2,
  SlidersHorizontal,
  ArrowLeft,
} from 'lucide-react';
import { TRUST_FEATURES, VEHICLE_FILTERS } from '../data/landingData';
import { apiRequest } from '../../lib/api/client';
import { API_ENDPOINTS } from '../../lib/api/endpoints';
import { useAuthSession } from '../../Hooks/UseContext/useAuthSession';
import { sanitizeText } from '../../lib/security/sanitize';

export interface SavedRoomRecord {
  id: number | string;
  user_id?: number | string;
  nickname?: string;
  room_name?: string;
  room_type?: string;
  width_cm?: number;
  length_cm?: number;
  height_cm?: number;
  style?: string;
  color_palette?: string;
  is_default?: boolean;
}

export interface HeroSearchSectionProps {
  mode?: 'auto' | 'customer' | 'workshop';
  onSearch?: (query: string, filters: Record<string, string>) => void;
  searchHref?: string;
}

const CATEGORY_LABEL_TO_ID: Record<string, string> = {
  'غرف النوم': '1',
  'الكنب والصالونات': '2',
  'المجالس العربية': '3',
  'غرف الطعام': '4',
  'الأثاث المكتبي': '5',
  'الخزائن والمطابخ': '6',
  'السجاد والديكور والإنارة': '7',
  'أثاث الحدائق والمداخل': '8',
};

const QUICK_POPULAR_TAGS = [
  { label: 'كنب ركنة مخمل', query: 'كنب' },
  { label: 'طقم غرفة نوم كينج', query: 'غرفة نوم' },
  { label: 'مجلس عربي ملكي', query: 'مجلس' },
  { label: 'طاولة طعام رخام', query: 'طعام' },
  { label: 'مكتب مدير جوز', query: 'مكتب' },
];

export default function HeroSearchSection({
  mode = 'auto',
  onSearch,
  searchHref = '/products',
}: HeroSearchSectionProps) {
  const router = useRouter();
  const { user, role } = useAuthSession();

  const effectiveMode = useMemo(() => {
    if (mode !== 'auto') return mode;
    return role === 'workshop' ? 'workshop' : 'customer';
  }, [mode, role]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({
    make: 'الكل',
    model: 'الكل',
    year: 'الكل',
    condition: 'الكل',
  });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const [savedRooms, setSavedRooms] = useState<SavedRoomRecord[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');

  useEffect(() => {
    let active = true;
    async function loadRooms() {
      try {
        const query = user?.id
          ? `${API_ENDPOINTS.savedRooms}?user_id=${encodeURIComponent(String(user.id))}`
          : `${API_ENDPOINTS.savedRooms}?_limit=4`;
        const data = await apiRequest<SavedRoomRecord[]>(query);
        if (active && Array.isArray(data)) {
          setSavedRooms(data);
          const defaultRoom = data.find((r) => r.is_default) || data[0];
          if (defaultRoom) {
            setSelectedRoomId(String(defaultRoom.id));
          }
        }
      } catch {
        // عرض هادئ دون تعطيل الصفحة الرئيسية عند غياب الخادم مؤقتاً
      }
    }
    loadRooms();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const selectedRoom = useMemo(
    () => savedRooms.find((r) => String(r.id) === selectedRoomId) || null,
    [savedRooms, selectedRoomId]
  );

  const handleFilterChange = (id: string, value: string) => {
    setFilters((prev) => ({ ...prev, [id]: value }));
  };

  const executeSearch = (customQuery?: string) => {
    const cleanQ = sanitizeText(
      typeof customQuery === 'string' ? customQuery : searchQuery
    );

    if (onSearch) {
      onSearch(cleanQ, filters);
      return;
    }

    const params = new URLSearchParams();
    if (cleanQ) params.set('q', cleanQ);

    if (filters.make && filters.make !== 'الكل') {
      const catId = CATEGORY_LABEL_TO_ID[filters.make];
      if (catId) params.set('category', catId);
      else params.set('categoryName', filters.make);
    }
    if (filters.model && filters.model !== 'الكل') {
      params.set('style', filters.model);
    }
    if (filters.year && filters.year !== 'الكل') {
      params.set('material', filters.year);
    }
    if (filters.condition && filters.condition !== 'الكل') {
      params.set('delivery', filters.condition);
    }
    if (selectedRoom?.width_cm && selectedRoom?.length_cm) {
      params.set('maxWidthCm', String(selectedRoom.width_cm));
      params.set('maxLengthCm', String(selectedRoom.length_cm));
    }

    const qs = params.toString();
    router.push(qs ? `${searchHref}?${qs}` : searchHref);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch();
  };

  const renderTrustIcon = (iconType: string) => {
    switch (iconType) {
      case 'verified':
        return <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />;
      case 'compare':
        return <BadgePercent className="w-4 h-4 text-[#C8922D] shrink-0" />;
      case 'delivery':
        return <Truck className="w-4 h-4 text-[#0F766E] shrink-0" />;
      default:
        return <Headphones className="w-4 h-4 text-[#C8922D] shrink-0" />;
    }
  };

  return (
    <section
      className="relative overflow-hidden bg-linear-to-b from-[#111927] via-[#172235] to-[#1D2B42] text-white pt-8 pb-12 sm:pt-12 sm:pb-16"
      dir="rtl"
    >
      {/* إضاءة خلفية هادئة */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#C8922D]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#0F766E]/15 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* العمود الأيمن: العنوان + محرك البحث + مقاسات الغرفة */}
          <div className="lg:col-span-7 space-y-6">
            {/* شارة السياق */}
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-[#FDE68A]">
              {effectiveMode === 'workshop' ? (
                <>
                  <Building2 className="w-4 h-4 text-[#FBBF24]" />
                  <span>بوابة المهندسين والفنادق والمشاريع — أسعار جملة ومواصفات تفصيل</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#FBBF24]" />
                  <span>رُوَاق المفروشات — متجر الأثاث الفاخر والديكور المتكامل</span>
                </>
              )}
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black leading-tight tracking-tight">
                أثّث مساحتك بذوقٍ{' '}
                <span className="text-[#FBBF24]">رفيع وخاماتٍ تدوم</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                اكتشف مئات قطع الأثاث الجاهزة أو اطلب تفصيلاً خاصاً من أفضل المعارض والمصانع الموثقة، مع فحص ملاءمة المقاسات لغرفتك وتوصيل وتركيب احترافي حتى باب منزلك.
              </p>
            </div>

            {/* شريط البحث الذكي + اختيار الغرفة */}
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl p-3 sm:p-4 text-[#141B29] shadow-2xl border border-white/20 space-y-3"
            >
              {/* صف اختيار المساحة المحفوظة */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 text-xs font-bold text-[#4A5568]">
                  <Ruler className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span>تحقق من ملاءمة المقاس لغرفتك:</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {savedRooms.length > 0 && (
                    <div className="relative">
                      <select
                        value={selectedRoomId}
                        onChange={(e) => setSelectedRoomId(e.target.value)}
                        aria-label="اختيار الغرفة المحفوظة"
                        className="appearance-none bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl pr-3 pl-8 py-1.5 text-xs font-bold text-[#141B29] focus:outline-none focus:border-[#C8922D]"
                      >
                        <option value="">كل المقاسات (بدون تصفية)</option>
                        {savedRooms.map((room) => (
                          <option key={String(room.id)} value={String(room.id)}>
                            {room.room_name || room.nickname || 'غرفة محفوظة'} (
                            {room.width_cm || 400}×{room.length_cm || 450} سم)
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  )}

                  <Link
                    href="/garage"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E] hover:text-[#115E59] bg-[#EEF6F4] px-2.5 py-1.5 rounded-lg transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{savedRooms.length > 0 ? 'إدارة غرفي' : 'أضف مقاس غرفتك'}</span>
                  </Link>
                </div>
              </div>

              {/* حقل البحث الرئيسي */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث عن: كنب مخمل، غرفة نوم كينج، طاولة رخام، كود القطعة..."
                    className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl pr-11 pl-4 py-3 text-sm font-medium text-[#141B29] placeholder:text-slate-400 focus:outline-none focus:border-[#C8922D] focus:bg-white transition-all"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedFilters((v) => !v)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl border text-xs font-bold transition-colors ${
                      showAdvancedFilters
                        ? 'bg-[#FDF8EE] border-[#C8922D] text-[#9A6F26]'
                        : 'bg-[#FAF8F5] border-[#E5DDD0] text-[#4A5568] hover:bg-slate-100'
                    }`}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span className="hidden sm:inline">فلاتر</span>
                  </button>

                  <button
                    type="submit"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-[#141B29] hover:bg-[#1E293B] text-white font-extrabold text-sm px-6 py-3 rounded-xl shadow-md transition-all cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-[#FBBF24]" />
                    <span>ابحث الآن</span>
                  </button>
                </div>
              </div>

              {/* فلاتر التصفية التفصيلية */}
              {showAdvancedFilters && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
                  {VEHICLE_FILTERS.map((filter) => (
                    <div key={filter.id} className="space-y-1">
                      <label className="block text-[11px] font-bold text-[#64748B]">
                        {filter.label}
                      </label>
                      <select
                        value={filters[filter.id] || 'الكل'}
                        onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                        className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-lg px-2.5 py-2 text-xs font-bold text-[#141B29] focus:outline-none focus:border-[#C8922D]"
                      >
                        {filter.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}

              {/* وسوم البحث السريع */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] font-bold text-[#64748B]">الأكثر طلباً:</span>
                {QUICK_POPULAR_TAGS.map((tag) => (
                  <button
                    key={tag.query}
                    type="button"
                    onClick={() => {
                      setSearchQuery(tag.query);
                      executeSearch(tag.query);
                    }}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#FAF8F5] hover:bg-[#FDF8EE] text-[#4A5568] hover:text-[#9A6F26] border border-[#E5DDD0] transition-colors cursor-pointer"
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </form>

            {/* أزرار الخدمات المباشرة */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C8922D] hover:bg-[#B07E22] text-[#141B29] font-extrabold text-sm transition-colors shadow-md"
              >
                <span>تصفح الكتالوج الكامل</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <Link
                href="/rfq"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm transition-colors"
              >
                <span>طلب تسعير وتفصيل خاص (RFQ)</span>
              </Link>
            </div>
          </div>

          {/* العمود الأيسر: البطاقة البصرية الفاخرة ومزايا الثقة */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl bg-[#0D1B2A]">
              <img
                src="/furniture/hero-living.jpg"
                alt="صالة معيشة فاخرة من رواق المفروشات"
                className="w-full h-64 sm:h-80 object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#0D1B2A]/90 via-transparent to-transparent" />

              <div className="absolute bottom-4 right-4 left-4 flex items-end justify-between gap-3">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-[#C8922D] text-[#141B29] text-[11px] font-black mb-1.5">
                    تشكيلة 2026 الحصرية
                  </span>
                  <p className="text-sm sm:text-base font-extrabold text-white">
                    جودة الأخشاب الأوروبية ولمسة الضيافة الأصيلة
                  </p>
                </div>
                <Link
                  href="/packages"
                  className="shrink-0 px-3.5 py-2 rounded-xl bg-white text-[#141B29] text-xs font-extrabold hover:bg-[#FAF8F5] transition-colors"
                >
                  باقات التجهيز
                </Link>
              </div>
            </div>

            {/* شريط المزايا الـ 4 */}
            <div className="grid grid-cols-2 gap-2.5">
              {TRUST_FEATURES.map((feat) => (
                <div
                  key={feat.id}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xs"
                >
                  {renderTrustIcon(feat.iconType)}
                  <span className="text-xs font-bold text-slate-100 leading-snug">
                    {feat.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
