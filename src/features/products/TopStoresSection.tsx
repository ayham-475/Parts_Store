'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Store,
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  ChevronLeft,
  RotateCcw,
  Building2,
  FileText,
} from 'lucide-react';
import { StoreDirectoryService } from './stores.service';

export interface StoreCardItem {
  id: string;
  slug: string;
  name: string;
  bannerUrl: string;
  logoUrl: string;
  rating: number;
  reviewsCount: number;
  location: string;
  deliveryTime: string;
  specialties: string[];
  isVerified: boolean;
  trustScore: number;
  returnPolicyDays: number;
  supportsB2BWholesale: boolean;
  taxInvoiceAvailable: boolean;
  avgResponseMinutes: number;
}

export interface TopStoresSectionProps {
  stores?: StoreCardItem[];
  isLoading?: boolean;
  title?: string;
  subtitle?: string;
  viewAllHref?: string;
}

export default function TopStoresSection({
  stores: propStores,
  isLoading: propLoading,
  title = 'المعارض والمصانع الموثقة',
  subtitle = 'نخبة معارض ومصانع المفروشات الأعلى تقييماً في الجودة والتركيب والالتزام بالمواعيد',
  viewAllHref = '/stores',
}: TopStoresSectionProps) {
  const [internalStores, setInternalStores] = useState<StoreCardItem[]>([]);
  const [internalLoading, setInternalLoading] = useState<boolean>(!propStores);

  useEffect(() => {
    if (propStores) {
      setInternalStores(propStores);
      setInternalLoading(false);
      return;
    }

    let active = true;
    StoreDirectoryService.getAllStores()
      .then((list) => {
        if (active) setInternalStores(list);
      })
      .catch(() => null)
      .finally(() => {
        if (active) setInternalLoading(false);
      });

    return () => {
      active = false;
    };
  }, [propStores]);

  const stores = propStores ?? internalStores;
  const isLoading = propLoading ?? internalLoading;

  return (
    <section id="stores" className="py-12 md:py-16 bg-[#FAF8F5]" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF6F4] text-[#0F766E] text-xs font-extrabold mb-3">
              <Store className="w-3.5 h-3.5" />
              <span>شركاء التميز والحرفية</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#141B29]">{title}</h2>
            <p className="text-sm text-[#4A5568] mt-1.5">{subtitle}</p>
          </div>

          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#141B29] hover:text-[#9A6F26] bg-white px-4 py-2.5 rounded-xl border border-[#E5DDD0] shadow-xs transition-all self-start sm:self-auto"
          >
            <span>جميع المعارض ({stores.length})</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-80 rounded-3xl bg-white border border-[#E5DDD0] animate-pulse p-5"
              >
                <div className="h-32 bg-slate-200 rounded-2xl mb-4" />
                <div className="h-5 bg-slate-200 rounded w-2/3 mb-3" />
                <div className="h-4 bg-slate-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : stores.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E5DDD0] p-10 text-center text-[#64748B]">
            لا توجد معارض متاحة حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stores.slice(0, 6).map((store) => (
              <article
                key={store.id}
                className="group bg-white rounded-3xl border border-[#E5DDD0] overflow-hidden shadow-xs hover:shadow-xl hover:border-[#C8922D]/60 transition-all duration-200 flex flex-col"
              >
                {/* صورة غلاف المعرض */}
                <div className="relative h-40 overflow-hidden bg-[#141B29]">
                  <img
                    src={store.bannerUrl || '/furniture/hero-living.jpg'}
                    alt={store.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#141B29]/80 via-[#141B29]/20 to-transparent" />

                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    {store.isVerified && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0F766E] text-white text-[11px] font-bold shadow-sm">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>معرض موثق</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-[#141B29] text-[11px] font-extrabold shadow-sm">
                      <Star className="w-3.5 h-3.5 text-[#C8922D] fill-[#C8922D]" />
                      <span>{store.rating.toFixed(1)}</span>
                      <span className="text-[#64748B] font-normal">({store.reviewsCount})</span>
                    </span>
                  </div>

                  {/* الشعار الدائري */}
                  <div className="absolute -bottom-6 right-5 w-14 h-14 rounded-2xl bg-white border-2 border-[#FAF8F5] shadow-md overflow-hidden flex items-center justify-center p-1.5">
                    <img
                      src={store.logoUrl || '/furniture/brand-logo.svg'}
                      alt={store.name}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="absolute bottom-3 left-4 text-[11px] font-bold text-[#FDE68A] bg-[#141B29]/75 px-2.5 py-1 rounded-lg backdrop-blur-xs">
                    موثوقية {store.trustScore}%
                  </div>
                </div>

                {/* تفاصيل المعرض */}
                <div className="pt-8 p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-[#141B29] group-hover:text-[#9A6F26] transition-colors">
                      {store.name}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4A5568] mt-2">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#C8922D]" />
                        {store.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#0F766E]" />
                        {store.deliveryTime}
                      </span>
                    </div>

                    {/* التخصصات */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {store.specialties.map((spec, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#E5DDD0] text-[#4A5568]"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* مزايا السياسة والضمان */}
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#64748B]">
                      <span className="inline-flex items-center gap-1">
                        <RotateCcw className="w-3.5 h-3.5 text-[#0F766E]" />
                        استبدال خلال {store.returnPolicyDays} أيام
                      </span>
                      {store.supportsB2BWholesale && (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-[#C8922D]" />
                          عقود مشاريع وفنادق
                        </span>
                      )}
                      {store.taxInvoiceAvailable && (
                        <span className="inline-flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-slate-500" />
                          فاتورة ضريبية
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/stores/${encodeURIComponent(store.slug)}`}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#141B29] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-bold transition-colors"
                    >
                      <span>زيارة المعرض وتصفح قطعه</span>
                      <ChevronLeft className="w-4 h-4 text-[#FBBF24]" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
