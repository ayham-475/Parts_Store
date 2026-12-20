'use client';

import { useEffect, useState } from 'react';
import StorefrontHeader from '../Components/shared/StorefrontHeader';
import HeroSearchSection from '../features/products/HeroSearchSection';
import MainCategoriesSection from '../features/categories/MainCategoriesSection';
import TopStoresSection, {
  StoreCardItem,
} from '../features/products/TopStoresSection';
import CarBrandsSection from '../features/products/CarBrandsSection';
import PromotionalOffers from '../features/products/PromotionalOffers';
import AboutSection from '../features/products/AboutSection';
import ContactSection from '../features/products/ContactSection';
import ProductSections from '../features/products/ProductSections';
import { useLogicProduct_cart_Comonents } from '../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';
import { StoreDirectoryService } from '../features/products/stores.service';
import { Footer } from '../Components/layout/Footer';

export default function HomePage() {
  const {
    isLoading: productsLoading,
    productCards,
    handleAddProductToCart,
    handleToggleFavorite,
  } = useLogicProduct_cart_Comonents();

  const [liveStores, setLiveStores] = useState<StoreCardItem[]>([]);
  const [storesLoading, setStoresLoading] = useState(true);

  useEffect(() => {
    let active = true;
    StoreDirectoryService.getAllStores()
      .then((list) => {
        if (active) setLiveStores(list);
      })
      .catch(() => null)
      .finally(() => {
        if (active) setStoresLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <StorefrontHeader />

      <div id="hero">
        <HeroSearchSection />
      </div>

      <div id="categories">
        <MainCategoriesSection />
      </div>

      <div id="products">
        <ProductSections
          products={productCards}
          isLoading={productsLoading}
          onAddToCart={handleAddProductToCart}
          onToggleFavorite={(product) => handleToggleFavorite(product)}
          pricingMode="auto"
          showSort={true}
          viewAllHref="/products"
          viewAllLabel="عرض كل المفروشات"
        />
      </div>

      <div id="stores">
        <TopStoresSection stores={liveStores} isLoading={storesLoading} />
      </div>

      <div id="styles">
        <CarBrandsSection />
      </div>

      <div id="offers">
        <PromotionalOffers />
      </div>

      <AboutSection />

      <div id="contact">
        <ContactSection />
      </div>

      <Footer />
    </main>
  );
}
