'use client';

import React, { Suspense, useMemo, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../Components/layout/Footer';
import ProductSections from '../../../features/products/ProductSections';
import { useLogicProduct_cart_Comonents } from '../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';
import { MAIN_CATEGORIES } from '../../../features/data/landingData';
import { sanitizeText } from '../../../lib/security/sanitize';

const STYLE_OPTIONS = [
  'الكل',
  'مودرن إيطالي',
  'نيو كلاسيك فاخر',
  'عربي معاصر',
  'كلاسيك فاخر',
  'مكتبي تنفيذي',
  'مودرن دافئ',
];

const MATERIAL_OPTIONS = [
  'الكل',
  'خشب زان',
  'خشب بلوط',
  'مخمل',
  'بوكلية',
  'رخام ترافرتين',
  'خشب جوز',
  'راتان',
];

function CatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQ = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || '';
  const initialStyle = searchParams.get('style') || 'الكل';
  const initialMaterial = searchParams.get('material') || 'الكل';
  const initialDelivery = searchParams.get('delivery') || 'الكل';

  const [query, setQuery] = useState(initialQ);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedStyle, setSelectedStyle] = useState(initialStyle);
  const [selectedMaterial, setSelectedMaterial] = useState(initialMaterial);
  const [selectedDelivery, setSelectedDelivery] = useState(initialDelivery);
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || '');
    setSelectedStyle(searchParams.get('style') || 'الكل');
    setSelectedMaterial(searchParams.get('material') || 'الكل');
    setSelectedDelivery(searchParams.get('delivery') || 'الكل');
  }, [searchParams]);

  const {
    isLoading,
    productCards,
    handleAddProductToCart,
    handleToggleFavorite,
  } = useLogicProduct_cart_Comonents();

  const filteredProducts = useMemo(() => {
    const cleanQ = sanitizeText(query).toLowerCase();
    const numericMax = Number(maxPrice) || 0;

    return productCards.filter((item) => {
      if (cleanQ) {
        const haystack = [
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
          .toLowerCase();
        if (!haystack.includes(cleanQ)) return false;
      }

      if (selectedCategory && String(item.categoryId ?? '') !== selectedCategory) {
        return false;
      }

      if (selectedStyle && selectedStyle !== 'الكل') {
        if (!(item.style || '').includes(selectedStyle)) return false;
      }

      if (selectedMaterial && selectedMaterial !== 'الكل') {
        if (!(item.material || '').includes(selectedMaterial)) return false;
      }

      if (selectedDelivery === 'شامل التركيب المجاني' && !item.assemblyIncluded) {
        return false;
      }

      if (inStockOnly && !item.inStock) return false;

      if (numericMax > 0 && item.price > numericMax) return false;

      return true;
    });
  }, [
    productCards,
    query,
    selectedCategory,
    selectedStyle,
    selectedMaterial,
    selectedDelivery,
    inStockOnly,
    maxPrice,
  ]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('');
    setSelectedStyle('الكل');
    setSelectedMaterial('الكل');
    setSelectedDelivery('الكل');
    setMaxPrice('');
    setInStockOnly(false);
    router.replace('/products');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6" dir="rtl">
      {/* الترويسة */}
      <div className="rounded-3xl bg-[#141B29] text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#FDE68A] text-xs font-extrabold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            كتالوج رُوَاق المفروشات
          </span>
          <h1 className="text-2xl sm:text-3xl font-black">
            اكتشف جميع قطع الأثاث والديكور
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            تصفية ذكية حسب الغرفة، الخامة، الطراز، والسعر مع مقارنة عروض المعارض
          </p>
        </div>

        <Link
          href="/rfq"
          className="px-5 py-2.5 rounded-xl bg-[#C8922D] hover:bg-[#B07E22] text-[#141B29] text-xs sm:text-sm font-black transition-colors shrink-0"
        >
          لم تجد مقاسك؟ اطلب تفصيل خاص
        </Link>
      </div>

      {/* شريط الفلاتر */}
      <div className="bg-white rounded-3xl border border-[#E5DDD0] p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالاسم، الخامة، الطراز، أو رمز القطعة..."
              className="w-full bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl pr-10 pl-4 py-2.5 text-sm text-[#141B29] focus:outline-none focus:border-[#C8922D]"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#141B29]"
          >
            <option value="">كل الأقسام</option>
            {MAIN_CATEGORIES.map((cat) => (
              <option key={cat.id} value={String(cat.categoryId)}>
                {cat.title}
              </option>
            ))}
          </select>

          <select
            value={selectedStyle}
            onChange={(e) => setSelectedStyle(e.target.value)}
            className="bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#141B29]"
          >
            {STYLE_OPTIONS.map((st) => (
              <option key={st} value={st}>
                الطراز: {st}
              </option>
            ))}
          </select>

          <select
            value={selectedMaterial}
            onChange={(e) => setSelectedMaterial(e.target.value)}
            className="bg-[#FAF8F5] border border-[#E5DDD0] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#141B29]"
          >
            {MATERIAL_OPTIONS.map((mat) => (
              <option key={mat} value={mat}>
                الخامة: {mat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[#4A5568]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#0F766E] w-4 h-4"
              />
              <span>المتوفر حالياً فقط</span>
            </label>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C8922D]" />
              <span>الحد الأقصى للسعر:</span>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="مثلاً 300000"
                className="w-28 bg-[#FAF8F5] border border-[#E5DDD0] rounded-lg px-2.5 py-1 text-xs font-bold text-[#141B29]"
              />
            </div>

            <span className="inline-flex items-center gap-1 text-[#0F766E]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              النتائج المطابقة: {filteredProducts.length} قطعة
            </span>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط الفلاتر</span>
          </button>
        </div>
      </div>

      {/* شبكة المنتجات */}
      <ProductSections
        products={filteredProducts}
        isLoading={isLoading}
        title="القطع المطابقة لبحثك"
        subtitle="اختر أي قطعة لمقارنة عروض المعارض والتحقق من المقاسات"
        layout="grid"
        showSort={true}
        pricingMode="auto"
        emptyMessage="لا توجد قطع مطابقة لخيارات البحث الحالية، جرب توسيع الفلاتر أو طلب تفصيل خاص."
        onAddToCart={handleAddProductToCart}
        onToggleFavorite={(p) => handleToggleFavorite(p)}
      />
    </div>
  );
}

export default function ProductsCatalogPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <StorefrontHeader />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto p-10 text-center text-sm font-bold text-[#64748B]">
            جاري تحميل كتالوج المفروشات...
          </div>
        }
      >
        <CatalogContent />
      </Suspense>
      <Footer />
    </main>
  );
}
