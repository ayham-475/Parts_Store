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
import TopStoresSection from '../../../features/products/TopStoresSection';
import { CLIENT_STORES_MOCK } from '../../../features/products/mockStores';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { QuickMaintenanceCategories } from '../../../features/buyer/buyer-home/client/QuickMaintenanceCategories';
import { ServiceKitsSection } from '../../../features/buyer/buyer-home/client/ServiceKitsSection';
import CarBrandsSection from '../../../features/products/CarBrandsSection';
import { useLogicProduct_cart_Comonents } from '../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

export default function ClientHomePage() {
  const { productCards, handleAddProductToCart, isLoading } =
    useLogicProduct_cart_Comonents();

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8FAFC]">
      {/* 1. الهيدر الذكي: يكتشف تلقائياً أن المستخدم customer ويعرض BuyerHeader */}
      <StorefrontHeader />

      {/* 2. قسم الرئيسية والبحث الهجين (#hero) */}
      <section id="hero" className="scroll-mt-24">
        <HeroSearchSection />
      </section>

      {/* 3. أقسام الصيانة السريعة حسب الوظيفة (#categories) */}
      <section id="categories" className="scroll-mt-24">
        <QuickMaintenanceCategories />
      </section>

      {/* 4. تصفح القطع بأسعار الأفراد B2C (#products) */}
      <section id="products" className="scroll-mt-24">
        <ProductSections
          title="قطع الصيانة الأكثر طلباً"
          subtitle="فحمات وفلاتر وبواجي بضمان التوافق والاسترجاع"
          eyebrow="مختارة لك"
          icon={<Flame size={20} />}
          iconContainerClass="bg-amber-100 text-amber-600"
          products={productCards}
          isLoading={isLoading}
          pricingMode="b2c"
          viewAllHref="/search?mode=b2c"
          viewAllLabel="تصفح جميع القطع"
          onAddToCart={handleAddProductToCart}
        />

        {/* قسم ثانٍ: أحدث القطع المضمونة */}
        <ProductSections
          title="قطع مضمونة التوافق لسيارتك"
          subtitle="قطع أصلية وبديلة معتمدة مع ضمان التاجر وسرعة التوصيل"
          eyebrow="ضمان التوافق"
          icon={<ShieldCheck size={20} />}
          iconContainerClass="bg-emerald-100 text-emerald-700"
          sectionBgClass="bg-white"
          products={productCards}
          isLoading={isLoading}
          pricingMode="b2c"
          viewAllHref="/search?verifiedFit=true"
          viewAllLabel="كل القطع المضمونة"
          onAddToCart={handleAddProductToCart}
        />
      </section>

      {/* 5. باقات الصيانة الدورية المجمّعة (#kits) */}
      <section id="kits" className="scroll-mt-24">
        <ServiceKitsSection />
      </section>

      {/* 6. أفضل المتاجر المعتمدة للأفراد (#stores) */}
      <section id="stores" className="scroll-mt-24">
        <TopStoresSection audience="customer" stores={CLIENT_STORES_MOCK} />
      </section>

      {/* 7. ماركات السيارات المدعومة (#brands) */}
      <section id="brands" className="scroll-mt-24">
        <CarBrandsSection />
      </section>

      {/* 8. بوابة «اطلب تسعيرة» للقطع النادرة والتشليح (#rfq) */}
      <section
        id="rfq"
        className="scroll-mt-24 max-w-[1360px] mx-auto px-4 sm:px-6 pb-14 pt-4"
      >
        <div className="rounded-3xl bg-gradient-to-l from-[#051C2C] via-[#092C44] to-[#0E3A59] border border-[#194B6B] p-6 sm:p-8 lg:p-10 text-white shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-[#FDE047] text-xs font-black">
              <FileText className="w-3.5 h-3.5" />
              <span>خدمة التسعير الذكي للقطع النادرة والتشليح</span>
            </span>

            <h2 className="text-xl sm:text-2xl lg:text-[26px] font-black leading-snug">
              لم تجد القطعة المطلوبة لسيارتك؟ أرسل طلب تسعيرة لعشرات المتاجر
            </h2>

            <p className="text-xs sm:text-sm font-bold text-slate-300 leading-relaxed">
              اكتب اسم القطعة أو صوّرها وأدخل رقم الهيكل (VIN) لسيارتك، وستصلك
              عروض أسعار رسمية من التجار المتخصصين خلال دقائق مع خيارات الجديد
              والمستعمل المضمون.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 w-full lg:w-auto">
            <Link
              href="/rfq"
              className="w-full sm:w-auto h-12 px-6 rounded-2xl bg-gradient-to-b from-[#FBBF24] to-[#F97316] hover:from-[#F59E0B] hover:to-[#EA580C] text-[#0F172A] font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
            >
              <Camera className="w-4 h-4" />
              <span>أنشئ طلب تسعيرة الآن</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}