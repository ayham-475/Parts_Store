'use client';

import { useAuthSession } from "../../../../../Hooks/UseContext/useAuthSession";
import { useToast } from "../../../../../Hooks/UseContext/useToast";
import { CartService } from "../../../../cart/services/cart.services";
import { useSellerInventory } from '../../../../inventory/hooks/useSellerInventory';
import {useMemo,useEffect,useState} from 'react';
import  {
  mapInventoryToProductCards,
  ProductCardItem,
} from '../../../../products/ProductSections';


export const useLogicProduct_cart_Comonents=()=>{
  const [cartCount, setCartCount] = useState<number>(0);
  
    const { items, isLoading } = useSellerInventory();
        const productCards = useMemo(
            () => mapInventoryToProductCards(Array.isArray(items) ? items : []),
            [items]
        );
    const { user } = useAuthSession();
    const { toast } = useToast();
    
     const handleAddProductToCart = async (product: ProductCardItem) => {
    try {
      await CartService.AddCartItem(user?.id ?? null, 'standard',   {
        store_id: 101,
        source_type: 'direct_inventory',
        inventory_id: product.id,
        vehicle_config_id: null,
        quantity: 1,
        added_unit_price_yer: product.price,
      });
      toast.success(`تمت  "${product.productName}" إلى السلة`);
    } catch {
      toast.error('تعذر إضافة القطعة للسلة، تأكد من تشغيل json-server');
    }
  };

  useEffect(() => {
    const refreshCount = async () => {
      const count = await CartService.getCartItemsCount(user?.id ?? null);
      setCartCount(count);
    };
  
    refreshCount();
    window.addEventListener('ghyar-cart-updated', refreshCount);
    return () => window.removeEventListener('ghyar-cart-updated', refreshCount);
  }, [user?.id]);
  return {
    isLoading,
    productCards,
    handleAddProductToCart,
    cartCount
  }
  }
