'use client';

import React from 'react';
import ProductSections from '../../../../products/ProductSections';
import { useLogicProduct_cart_Comonents } from './ٍshared_Logic_cart_and_Products';

interface HomeProductsSectionWrapperProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  eyebrow?: string;
  iconContainerClass?: string;
  sectionBgClass?: string;
  pricingMode?: 'auto' | 'b2c' | 'b2b';
  viewAllHref?: string;
  viewAllLabel?: string;
  onlyFeatured?: boolean;
}

export default function HomeProductsSectionWrapper({
  title,
  subtitle,
  icon,
  eyebrow,
  iconContainerClass,
  sectionBgClass,
  pricingMode = 'auto',
  viewAllHref,
  viewAllLabel,
  onlyFeatured = false,
}: HomeProductsSectionWrapperProps) {
  const {
    productCards,
    isLoading,
    handleAddProductToCart,
    handleToggleFavorite,
  } = useLogicProduct_cart_Comonents();

  const displayProducts = onlyFeatured
    ? productCards.slice(0, 8)
    : productCards;

  return (
    <ProductSections
      title={title}
      subtitle={subtitle}
      icon={icon}
      eyebrow={eyebrow}
      iconContainerClass={iconContainerClass}
      sectionBgClass={sectionBgClass}
      pricingMode={pricingMode}
      products={displayProducts}
      isLoading={isLoading}
      viewAllHref={viewAllHref}
      viewAllLabel={viewAllLabel}
      onAddToCart={handleAddProductToCart}
      onToggleFavorite={(p) => handleToggleFavorite(p)}
    />
  );
}
