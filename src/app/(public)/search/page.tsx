'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../Components/layout/Footer';
import ProductSections from '../../../features/products/ProductSections';
import { useLogicProduct_cart_Comonents } from '../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';
import { sanitizeText } from '../../../lib/security/sanitize';

function SearchInner() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const {
    isLoading,
    productCards,
    handleAddProductToCart,
    handleToggleFavorite,
  } = useLogicProduct_cart_Comonents();

  const results = useMemo(() => {
    const clean = sanitizeText(query).toLowerCase();
    if (!clean) return productCards;
    return productCards.filter((item) =>
      [
        item.productName,
        item.brand,
        item.mpn,
        item.categoryName,
        item.style,
        item.material,
        item.storeName,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(clean)
    );
  }, [productCards, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6" dir="rtl">
      <div className="bg-white rounded-3xl border border-[#E5DDD0] p-6 shadow-xs space-y-4">
        <h1 className="text-2xl font-black text-[#141B29]">البحث في رُوَاق المفروشات</h1>
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اكتب اسم القطعة، الخامة، الطراز، أو رمز SKU..."
            className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-2xl pr-12 pl-4 py-3.5 text-sm font-medium text-[#141B29] focus:outline-none focus:border-[#C8922D]"
          />
        </div>
      </div>

      <ProductSections
        products={results}
        isLoading={isLoading}
        title={query.trim() ? `نتائج البحث عن "${query.trim()}"` : 'جميع القطع المتوفرة'}
        subtitle={`تم العثور على ${results.length} قطعة`}
        layout="grid"
        showSort={true}
        pricingMode="auto"
        onAddToCart={handleAddProductToCart}
        onToggleFavorite={(p) => handleToggleFavorite(p)}
      />
    </div>
  );
}

export default function SearchPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <StorefrontHeader />
      <Suspense fallback={<div className="p-10 text-center text-sm">جاري التحميل...</div>}>
        <SearchInner />
      </Suspense>
      <Footer />
    </main>
  );
}
