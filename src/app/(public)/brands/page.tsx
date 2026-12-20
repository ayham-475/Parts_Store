'use client';

import React from 'react';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../Components/layout/Footer';
import CarBrandsSection from '../../../features/products/CarBrandsSection';
import ProductSections from '../../../features/products/ProductSections';
import { useLogicProduct_cart_Comonents } from '../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

export default function StylesAndMaterialsPage() {
  const {
    isLoading,
    productCards,
    handleAddProductToCart,
    handleToggleFavorite,
  } = useLogicProduct_cart_Comonents();

  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />
      <CarBrandsSection />
      <ProductSections
        products={productCards}
        isLoading={isLoading}
        title="مختارات من أفخم الخامات الطبيعية"
        subtitle="خشب الزان الأوروبي، الجوز، الرخام الطبيعي، وأقمشة المخمل المعالجة"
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
