'use client';

import React from 'react';
import Link from 'next/link';
import {
  Flame,
  ShieldCheck,
  FileText,
  Camera,
  ArrowLeft,
} from 'lucide-react';
import HeroSearchSection from '../../../features/products/HeroSearchSection';
import ProductSections from '../../../features/products/ProductSections';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { QuickMaintenanceCategories } from '../../../features/buyer/buyer-home/client/QuickMaintenanceCategories';
import { ServiceKitsSection } from '../../../features/buyer/buyer-home/client/ServiceKitsSection';
import CarBrandsSection from '../../../features/products/CarBrandsSection';
import PromotionalOffers from '../../../features/products/PromotionalOffers';
import { Footer } from '../../../Components/layout/Footer';
import { useLogicProduct_cart_Comonents } from '../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

export default function ClientHomePage() {
  const { productCards, handleAddProductToCart, isLoading } =
    useLogicProduct_cart_Comonents();

  return (
    <div dir="rtl" className="min-h-screen bg-[#F4F4F5] text-[#18181B]">
      {/* الهيدر التكيفي للعميل */}
      <StorefrontHeader />

      {/* 1. قسم الرئيسية والبحث (#hero) */}
      <section id="hero" className="scroll-mt-24">
        <HeroSearchSection />
      </section>

      {/* 2. أقسام الصيانة السريعة حسب الوظيفة (#categories) */}
      <section id="categories" className="scroll-mt-24">
        <QuickMaintenanceCategories />
      </section>

      {/* 3. تصفح القطع (#products) */}
      <section id="products" className="scroll-mt-24">
        <ProductSections
          title="قطع الصيانة الأكثر طلباً"
          subtitle="فحمات وفلاتر وبواجي بضمان التوافق والاسترجاع"
          eyebrow="مختارة لك"
          icon={<Flame size={20} />}
          iconContainerClass="bg-red-50 text-[#DC2626]"
          products={productCards}
          isLoading={isLoading}
          pricingMode="b2c"
          viewAllHref="/search"
          viewAllLabel="تصفح جميع القطع"
          onAddToCart={handleAddProductToCart}
        />

        <ProductSections
          title="قطع مضمونة التوافق لسيارتك"
          subtitle="قطع أصلية وبديلة معتمدة مع ضمان المتجر وسرعة التوصيل"
          eyebrow="ضمان التوافق"
          icon={<ShieldCheck size={20} />}
          iconContainerClass="bg-[#18181B] text-[#F87171]"
          sectionBgClass="bg-white"
          products={productCards}
          isLoading={isLoading}
          pricingMode="b2c"
          viewAllHref="/search"
          viewAllLabel="كل القطع المضمونة"
          onAddToCart={handleAddProductToCart}
        />
      </section>

      {/* 4. باقات الصيانة الدورية (#kits) */}
      <section id="kits" className="scroll-mt-24">
        <ServiceKitsSection />
      </section>

      {/* 5. العروض الحصرية (#offers) */}
      <section id="offers" className="scroll-mt-24">
        <PromotionalOffers />
      </section>

      {/* 6. ماركات السيارات المدعومة (#brands) */}
      <section id="brands" className="scroll-mt-24">
        <CarBrandsSection />
      </section>

      <Footer />
    </div>
  );
}