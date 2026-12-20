'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Store, Search, MapPin, ShieldCheck, Star, ChevronLeft } from 'lucide-react';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../Components/layout/Footer';
import { StoreDirectoryService } from '../../../features/products/stores.service';
import { StoreCardItem } from '../../../features/products/TopStoresSection';

export default function StoresDirectoryPage() {
  const [stores, setStores] = useState<StoreCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    StoreDirectoryService.getAllStores()
      .then(setStores)
      .catch(() => setStores([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stores;
    return stores.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        s.specialties.some((sp) => sp.toLowerCase().includes(q))
    );
  }, [stores, query]);

  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="rounded-3xl bg-[#141B29] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#FDE68A] text-xs font-extrabold mb-2">
              <Store className="w-3.5 h-3.5" />
              شركاء رُوَاق المفروشات
            </span>
            <h1 className="text-2xl sm:text-3xl font-black">
              دليل المعارض ومصانع الأثاث المعتمدة
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              معارض مرخصة خاضعة لتقييم الجودة، سرعة التركيب، وسياسات الاستبدال الواضحة
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث باسم المعرض أو المدينة..."
              className="w-full bg-white text-[#141B29] rounded-xl pr-10 pl-4 py-2.5 text-sm font-medium focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 rounded-3xl bg-white border border-[#E5DDD0] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((store) => (
              <article
                key={store.id}
                className="bg-white rounded-3xl border border-[#E5DDD0] overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-40 bg-[#141B29]">
                    <img
                      src={store.bannerUrl || '/furniture/hero-living.jpg'}
                      alt={store.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      {store.isVerified && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0F766E] text-white text-[11px] font-bold">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          موثق
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#141B29] text-[11px] font-black">
                        <Star className="w-3.5 h-3.5 text-[#C8922D] fill-[#C8922D]" />
                        {store.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <h2 className="text-lg font-black text-[#141B29]">{store.name}</h2>
                    <p className="text-xs text-[#64748B] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#C8922D]" />
                      {store.location}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {store.specialties.map((sp, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#E5DDD0] text-[#4A5568]"
                        >
                          {sp}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <Link
                    href={`/stores/${encodeURIComponent(store.slug)}`}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#141B29] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-bold transition-colors"
                  >
                    <span>عرض منتجات المعرض</span>
                    <ChevronLeft className="w-4 h-4 text-[#FBBF24]" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
