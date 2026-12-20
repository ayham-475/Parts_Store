'use client';

import React from 'react';
import ProductSections from '../../../../products/ProductSections';
import { useLogicProduct_cart_Comonents } from './ٍshared_Logic_cart_and_Products';

export default function HomeProductsSectionWrapper({title,subtitle,icon,eyebrow,iconContainerClass,pricingMode,viewAllHref,viewAllLabel}) {
  const { productCards, isLoading, handleAddProductToCart } = useLogicProduct_cart_Comonents();

  return (
    <ProductSections
      title={title}
      subtitle={subtitle}
      icon={icon}
      eyebrow={eyebrow}
      iconContainerClass={iconContainerClass}
      pricingMode={pricingMode}
      products={productCards}
      isLoading={isLoading}
      viewAllHref={viewAllHref}
      viewAllLabel={viewAllLabel}
      onAddToCart={handleAddProductToCart}
    />
  );
}