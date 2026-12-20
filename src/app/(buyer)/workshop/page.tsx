'use client';

import React from 'react';
import { Wrench } from 'lucide-react';
import HeroSearchSection from '../../../features/products/HeroSearchSection';
import ProductSections from '../../../features/products/ProductSections';
import TopStoresSection from '../../../features/products/TopStoresSection';
import { WORKSHOP_SUPPLIERS_MOCK } from '../../../features/products/mockStores';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import CarBrandsSection from '../../../features/products/CarBrandsSection';
import { WorkshopBulkQuoteBox } from '../../../features/buyer/buyer-home/worshops/WorkshopBulkQuoteBox';
import { LiveIncomingQuotesTable } from '../../../features/buyer/buyer-home/worshops/LiveIncomingQuotesTable';
import { FrequentWorkshopReorders } from '../../../features/buyer/buyer-home/worshops/FrequentWorkshopReorders';
import { useLogicProduct_cart_Comonents } from '../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

export default function WorkshopsHomePage() {
  const { productCards, handleAddProductToCart, isLoading } =
    useLogicProduct_cart_Comonents();

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8FAFC]">
      {/* 1. الهيدر الذكي: يكتشف تلقائياً أن المستخدم workshop ويعرض BuyerHeader */}
      <StorefrontHeader />

      {/* 2. قسم البحث السريع بالـ VIN وسيارات الورشة (#hero) */}
      <section id="hero" className="scroll-mt-24">
        <HeroSearchSection />
      </section>

      {/* 3. أداة طلب قائمة قطع كاملة دفعة واحدة (#bulk-rfq) */}
      <section id="bulk-rfq" className="scroll-mt-24">
        <WorkshopBulkQuoteBox />
      </section>

      {/* 4. جدول أحدث عروض التسعير الواردة من الموردين (#quotes) */}
      <section id="quotes" className="scroll-mt-24">
        <LiveIncomingQuotesTable />
      </section>

      {/* 5. كتالوج التوريد السريع بأسعار الجملة B2B (#products) */}
      <section id="products" className="scroll-mt-24">
        <ProductSections
          title="كتالوج التوريد السريع للورش"
          subtitle="أسعار الجملة المعتمدة (B2B) مع إظهار الرصيد المتوفر في المستودع"
          eyebrow="خصم قطاع الأعمال مفعّل"
          icon={<Wrench size={20} />}
          iconContainerClass="bg-[#0A1128] text-[#FDE047]"
          products={productCards}
          isLoading={isLoading}
          pricingMode="b2b"
          viewAllHref="/search?mode=b2b"
          viewAllLabel="كتالوج الجملة الكامل"
          onAddToCart={handleAddProductToCart}
        />
      </section>

      {/* 6. موردو الجملة المعتمدون للورش (#stores) */}
      <section id="stores" className="scroll-mt-24">
        <TopStoresSection
          stores={WORKSHOP_SUPPLIERS_MOCK}
          audience="workshop"
        />
      </section>

      {/* 7. ماركات السيارات المدعومة (#brands) */}
      <section id="brands" className="scroll-mt-24">
        <CarBrandsSection />
      </section>

      {/* 8. إعادة الطلب السريع للقطع الاستهلاكية (#reorders) */}
      <section id="reorders" className="scroll-mt-24">
        <FrequentWorkshopReorders />
      </section>
    </div>
  );
}