'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Heart, ArrowLeft } from 'lucide-react';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../Components/layout/Footer';
import ProductSections from '../../../features/products/ProductSections';
import { useLogicProduct_cart_Comonents } from '../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

export default function FavoritesPage() {
  const {
    isLoading,
    productCards,
    handleAddProductToCart,
    handleToggleFavorite,
  } = useLogicProduct_cart_Comonents();

  const favoriteItems = useMemo(
    () => productCards.filter((item) => item.isFavorite),
    [productCards]
  );

  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="rounded-3xl bg-white border border-[#E5DDD0] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Heart className="w-6 h-6 fill-rose-600" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#141B29]">قائمة المفضلة</h1>
              <p className="text-xs sm:text-sm text-[#64748B]">
                القطع التي قمت بحفظها للمقارنة أو الشراء لاحقاً ({favoriteItems.length})
              </p>
            </div>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141B29] text-white text-xs sm:text-sm font-bold self-start sm:self-auto"
          >
            <span>استكشاف المزيد من الأثاث</span>
            <ArrowLeft className="w-4 h-4 text-[#FBBF24]" />
          </Link>
        </div>

        <ProductSections
          products={favoriteItems}
          isLoading={isLoading}
          title="مختاراتك المحفوظة"
          subtitle="أضف أياً منها إلى سلة المشتريات أو راجع أبعادها قبل الاعتماد"
          layout="grid"
          showSort={false}
          pricingMode="auto"
          emptyMessage="لم تحفظ أي قطع في المفضلة بعد. اضغط على أيقونة القلب بجانب أي قطعة لحفظها هنا."
          onAddToCart={handleAddProductToCart}
          onToggleFavorite={(p) => handleToggleFavorite(p)}
        />
      </div>

      <Footer />
    </main>
  );
}
