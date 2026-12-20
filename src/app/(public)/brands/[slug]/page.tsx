'use client';

import React, { useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import StorefrontHeader from '../../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../../Components/layout/Footer';
import ProductSections from '../../../../features/products/ProductSections';
import { useLogicProduct_cart_Comonents } from '../../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

export default function StyleOrBrandDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(String(params?.slug || ''));

  const {
    isLoading,
    productCards,
    handleAddProductToCart,
    handleToggleFavorite,
  } = useLogicProduct_cart_Comonents();

  const filtered = useMemo(() => {
    const q = slug.toLowerCase();
    const matched = productCards.filter((item) =>
      [item.style, item.material, item.brand, item.categoryName]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
    return matched.length > 0 ? matched : productCards;
  }, [productCards, slug]);

  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <Link
          href="/brands"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] hover:text-[#115E59]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى دليل الخامات والطرازات</span>
        </Link>
      </div>
      <ProductSections
        products={filtered}
        isLoading={isLoading}
        title={`تصاميم مختارة: ${slug}`}
        subtitle="تشكيلة الأثاث المطابقة لهذا الطراز أو الخامة"
        layout="grid"
        showSort={true}
        pricingMode="auto"
        onAddToCart={handleAddProductToCart}
        onToggleFavorite={(p) => handleToggleFavorite(p)}
      />
      <Footer />
    </main>
  );
}
