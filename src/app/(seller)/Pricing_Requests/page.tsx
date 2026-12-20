'use client';

import React from 'react';
import {
  Award,
  Car,
  Clock,
  Flame,
  MapPin,
  RefreshCw,
  Send,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { CITY_NAMES_MAP } from '../../../features/Pricing_Requests/types';
import { useSellerRfqConsole } from '../../../features/Pricing_Requests/hooks/useSellerRfqConsole';
import { SellerRfqStatsAndFilters } from '../../../features/Pricing_Requests/components/SellerRfqStatsAndFilters';
import { SellerQuoteStudio } from '../../../features/Pricing_Requests/components/SellerQuoteStudio';

export default function SellerRfqManagementPage() {
  const c = useSellerRfqConsole();

  if (!c.store || c.isLoading) {
    return (
      <div
        dir="rtl"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-6 space-y-4 animate-pulse"
      >
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-white border border-slate-200"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 h-96 rounded-3xl bg-white border border-slate-200" />
          <div className="lg:col-span-8 h-96 rounded-3xl bg-white border border-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6  pb-20 space-y-4"
    >
      {/* 1. الترويسة العلوية */}
      {/* 2. مؤشرات الأداء وشريط البحث والفلترة */}
      <SellerRfqStatsAndFilters c={c} />

      {/* 3. مساحة العمل الرئيسية (القائمة الجانبية + استوديو الفحص والتسعير) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* القائمة الجانبية للطلبات الواردة */}
        <aside className="lg:col-span-4 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-black text-slate-500">
              الطلبات المطابقة ({c.filteredInbox.length})
            </span>
          </div>

          <div
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            className="space-y-2.5 max-h-[75vh] overflow-y-auto pb-2 [&::-webkit-scrollbar]:hidden"
          >
            {c.filteredInbox.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs font-bold text-slate-500">
                لا توجد طلبات ضمن الفلتر المحدد
              </div>
            ) : (
              c.filteredInbox.map((entry) => {
                const isSelected =
                  String(entry.request.id) ===
                  String(c.selectedRfq?.request.id);
                const city = entry.request.city_id
                  ? CITY_NAMES_MAP[entry.request.city_id]
                  : '';

                return (
                  <button
                    key={entry.request.id}
                    type="button"
                    onClick={() => c.setSelectedRfqId(entry.request.id)}
                    className={`w-full text-right p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-white border-[#0057FF] ring-1 ring-[#0057FF] shadow-sm'
                        : 'bg-white border-slate-200/90 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-black text-slate-900"
                        >
                          {entry.request.request_code}
                        </span>
                        {entry.request.urgency_level === 'urgent' && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-black">
                            <Flame className="w-3 h-3" /> مستعجل
                          </span>
                        )}
                      </div>

                      {entry.myQuote ? (
                        entry.myQuote.status === 'awarded' ||
                        entry.myQuote.status === 'partially_awarded' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[10.5px] font-black">
                            <Award className="w-3 h-3" /> فائز
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 text-[10.5px] font-black">
                            <Send className="w-3 h-3" /> تم التسعير
                          </span>
                        )
                      ) : entry.isExpired ? (
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-500 text-[10.5px] font-bold">
                          منتهي
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-[#0057FF] text-[10.5px] font-black">
                          جديد للتسعير
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-black text-slate-800 flex items-center gap-1.5 truncate">
                      <Car className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {entry.request.vehicle_summary_text || 'مركبة غير محددة'}
                      </span>
                    </p>

                    <p className="text-[11.5px] font-bold text-slate-600 truncate">
                      {entry.items
                        .map((i) => i.requested_part_name)
                        .join(' + ') || 'بدون بنود'}
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] font-bold text-slate-500">
                      <div className="flex items-center gap-2">
                        {entry.isWorkshopRequest && (
                          <span className="inline-flex items-center gap-0.5 text-amber-700 font-black">
                            <Wrench className="w-3 h-3" /> ورشة
                          </span>
                        )}
                        {city && (
                          <span className="inline-flex items-center gap-0.5">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            {city}
                          </span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1 text-slate-400 whitespace-nowrap">
                        <Clock className="w-3 h-3" />
                        {entry.items.length} قطع
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* استوديو الفحص والتسعير */}
        <section className="lg:col-span-8">
          <SellerQuoteStudio c={c} />
        </section>
      </div>
    </div>
  );
}