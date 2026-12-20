'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  MapPin,
  ShieldCheck,
  Star,
  Clock,
  RotateCcw,
  Phone,
  ArrowRight,
} from 'lucide-react';
import StorefrontHeader from '../../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../../Components/layout/Footer';
import ProductSections from '../../../../features/products/ProductSections';
import {
  StoreApiRecord,
  StoreDirectoryService,
  mapStoreToCard,
} from '../../../../features/products/stores.service';
import { useLogicProduct_cart_Comonents } from '../../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

export default function StoreProfilePage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug || '');

  const [rawStore, setRawStore] = useState<StoreApiRecord | null>(null);
  const [loadingStore, setLoadingStore] = useState(true);

  const {
    isLoading: loadingProducts,
    productCards,
    handleAddProductToCart,
    handleToggleFavorite,
  } = useLogicProduct_cart_Comonents();

  useEffect(() => {
    setLoadingStore(true);
    StoreDirectoryService.getStoreBySlugOrId(slug)
      .then(setRawStore)
      .catch(() => setRawStore(null))
      .finally(() => setLoadingStore(false));
  }, [slug]);

  const card = useMemo(() => (rawStore ? mapStoreToCard(rawStore) : null), [rawStore]);

  const storeProducts = useMemo(() => {
    if (!rawStore) return [];
    return productCards.filter(
      (p) => String(p.storeId) === String(rawStore.id)
    );
  }, [productCards, rawStore]);

  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {loadingStore ? (
          <div className="h-64 bg-white rounded-3xl border border-[#E5DDD0] animate-pulse" />
        ) : !card || !rawStore ? (
          <div className="bg-white rounded-3xl border border-[#E5DDD0] p-10 text-center space-y-4">
            <h1 className="text-xl font-black text-[#141B29]">
              المعرض المطلوب غير موجود
            </h1>
            <Link
              href="/stores"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141B29] text-white text-sm font-bold"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة لدليل المعارض</span>
            </Link>
          </div>
        ) : (
          <>
            {/* غلاف المعرض */}
            <section className="bg-white rounded-3xl border border-[#E5DDD0] overflow-hidden shadow-xs">
              <div className="relative h-48 sm:h-64 bg-[#141B29]">
                <img
                  src={card.bannerUrl}
                  alt={card.name}
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#141B29] via-[#141B29]/30 to-transparent" />
              </div>

              <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl sm:text-3xl font-black text-[#141B29]">
                      {card.name}
                    </h1>
                    {card.isVerified && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0F766E] text-white text-xs font-bold">
                        <ShieldCheck className="w-4 h-4" />
                        معرض موثق ({card.trustScore}%)
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FDF8EE] text-[#9A6F26] text-xs font-black">
                      <Star className="w-3.5 h-3.5 text-[#C8922D] fill-[#C8922D]" />
                      {card.rating.toFixed(1)} ({card.reviewsCount} تقييم)
                    </span>
                  </div>

                  {rawStore.bio && (
                    <p className="text-sm text-[#4A5568] max-w-3xl leading-relaxed">
                      {rawStore.bio}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[#64748B]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#C8922D]" />
                      {card.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#0F766E]" />
                      {card.deliveryTime}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <RotateCcw className="w-4 h-4 text-[#0F766E]" />
                      استرجاع خلال {card.returnPolicyDays} أيام
                    </span>
                    {rawStore.whatsapp_number && (
                      <span className="inline-flex items-center gap-1.5" dir="ltr">
                        <Phone className="w-4 h-4 text-[#C8922D]" />
                        {rawStore.whatsapp_number}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href="/rfq"
                  className="shrink-0 px-5 py-3 rounded-xl bg-[#141B29] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-bold text-center transition-colors"
                >
                  اطلب تسعيرة تفصيل من المعرض
                </Link>
              </div>
            </section>

            {/* منتجات المعرض */}
            <ProductSections
              products={storeProducts}
              isLoading={loadingProducts}
              title={`تشكيلة ${card.name} (${storeProducts.length})`}
              subtitle="جميع القطع المتوفرة حالياً لدى المعرض مع خيارات التوصيل والتركيب"
              layout="grid"
              showSort={true}
              pricingMode="auto"
              onAddToCart={handleAddProductToCart}
              onToggleFavorite={(p) => handleToggleFavorite(p)}
            />
          </>
        )}
      </div>

      <Footer />
    </main>
  );
}
