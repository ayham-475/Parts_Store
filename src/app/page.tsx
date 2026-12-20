//hi nothin happens but to github
//hi nothin happens but to github
//hi nothin happens but to github
import Image from "next/image";
import HeroSearchSection from "../features/products/HeroSearchSection";
import MainCategoriesSection from "../features/categories/MainCategoriesSection";
import TopRequestedProducts from "../features/products/TopRequestedProducts";
import ProductSections from "../features/products/ProductSections";
import CarBrandsSection from "../features/products/CarBrandsSection";
import PromotionalOffers from "../features/products/PromotionalOffers";
import AboutSection from "../features/products/AboutSection";
import ContactSection from "../features/products/ContactSection";
import { Footer } from "../Components/layout/Footer";
import StorefrontHeader from "../Components/shared/StorefrontHeader"
import HomeProductsSectionWrapper from "../features/buyer/buyer-home/components/shared/HomeProductsSectionWrapper";
import {Wrench  } from 'lucide-react';
export default async function Home() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F4F4F5] text-[#18181B]">
      <StorefrontHeader />

      <main>
        <div id="hero" className="scroll-mt-24"><HeroSearchSection /></div>
        <div id="categories" className="scroll-mt-24"><MainCategoriesSection /></div>
        <div id="products" className="scroll-mt-24">
          <HomeProductsSectionWrapper
            title="المنتجات الأكثر تقييماً"
            subtitle="القطع الأعلى تقييماً ومبيعاً في المتجر"
            eyebrow="الأكثر اختياراً"
            icon={<Wrench size={20} />}
            iconContainerClass="bg-[#18181B] text-[#F87171] shadow-sm"
            pricingMode="b2c"
            viewAllHref="/search"
            viewAllLabel="تصفح جميع القطع"
          />
        </div>
        <div id="top-requested" className="scroll-mt-24">
          <HomeProductsSectionWrapper
            title="المنتجات الأكثر طلباً"
            subtitle="أكثر قطع الغيار طلباً وثقةً من عملائنا"
            eyebrow="مضمونة التوافق"
            icon={<Wrench size={20} />}
            iconContainerClass="bg-[#DC2626] text-white shadow-sm"
            pricingMode="b2c"
            viewAllHref="/search"
            viewAllLabel="تصفح جميع القطع"
          />
        </div>
        <div id="brands" className="scroll-mt-24"><CarBrandsSection /></div>
        <div id="offers" className="scroll-mt-24"><PromotionalOffers /></div>
        <div id="about" className="scroll-mt-24"><AboutSection /></div>
        <div id="contact" className="scroll-mt-24"><ContactSection /></div>
      </main>
      <Footer />
    </div>
  );
}


