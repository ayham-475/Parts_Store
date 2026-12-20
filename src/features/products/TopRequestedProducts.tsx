'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import ProductSections from './ProductSections';
import { useLogicProduct_cart_Comonents } from '../buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

export default function TopRequestedProducts() {
  const {
    isLoading,
    productCards,
    handleAddProductToCart,
    handleToggleFavorite,
  } = useLogicProduct_cart_Comonents();

  return (
    <ProductSections
      products={productCards.slice(0, 8)}
      isLoading={isLoading}
      title="الأكثر طلباً في معارض المفروشات"
      subtitle="قطع مختارة بعناية بتقييمات مرتفعة وشحن سريع مع خدمة التركيب"
      eyebrow="اختيارات العملاء المفضلة"
      icon={<Sparkles className="w-5 h-5 text-[#C8922D]" />}
      viewAllHref="/products"
      viewAllLabel="عرض الكتالوج الكامل"
      layout="carousel"
      pricingMode="auto"
      showSort={false}
      onAddToCart={handleAddProductToCart}
      onToggleFavorite={(product) => handleToggleFavorite(product)}
    />
  );
}
