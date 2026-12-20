'use client';

import { useMemo, useEffect, useState, useCallback } from 'react';
import { useAuthSession } from '../../../../../Hooks/UseContext/useAuthSession';
import { useToast } from '../../../../../Hooks/UseContext/useToast';
import { CartService } from '../../../../cart/services/cart.services';
import { FavoritesService } from '../../../../favorites/favorites.service';
import { StoreDirectoryService } from '../../../../products/stores.service';
import { useSellerInventory } from '../../../../inventory/hooks/useSellerInventory';
import {
  mapInventoryToProductCards,
  ProductCardItem,
} from '../../../../products/ProductSections';

export const useLogicProduct_cart_Comonents = () => {
  const [cartCount, setCartCount] = useState<number>(0);
  const [storesMap, setStoresMap] = useState<Record<string, string>>({});
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());

  const { items, isLoading } = useSellerInventory({ publicMode: true });
  const { user, role } = useAuthSession();
  const { toast } = useToast();

  useEffect(() => {
    StoreDirectoryService.getStoreRawList()
      .then((stores) => {
        const map: Record<string, string> = {};
        stores.forEach((s) => {
          map[String(s.id)] = s.store_name;
        });
        setStoresMap(map);
      })
      .catch(() => null);
  }, []);

  const refreshFavorites = useCallback(async () => {
    const rows = await FavoritesService.getFavorites(user?.id ?? null);
    setFavoriteIds(new Set(rows.map((r) => String(r.inventory_id))));
  }, [user?.id]);

  useEffect(() => {
    refreshFavorites();
    window.addEventListener('riwaq-favorites-updated', refreshFavorites);
    return () =>
      window.removeEventListener('riwaq-favorites-updated', refreshFavorites);
  }, [refreshFavorites]);

  const productCards = useMemo(
    () =>
      mapInventoryToProductCards(
        Array.isArray(items) ? items : [],
        storesMap,
        favoriteIds
      ),
    [items, storesMap, favoriteIds]
  );

  const handleAddProductToCart = async (product: ProductCardItem) => {
    try {
      const effectivePrice =
        role === 'workshop' && product.b2bPrice
          ? product.b2bPrice
          : product.price;

      await CartService.AddCartItem(user?.id ?? null, 'standard', {
        store_id: product.storeId || '6c33',
        source_type: 'direct_inventory',
        inventory_id: product.id,
        vehicle_config_id: null,
        selected_fitment_criteria_json: {
          color: product.colors?.[0]?.name || 'الافتراضي',
          dimensionsText: product.dimensionsText || '',
        },
        quantity: 1,
        added_unit_price_yer: effectivePrice,
      });
      toast.success(`تمت إضافة "${product.productName}" إلى السلة بنجاح`);
    } catch {
      toast.error('تعذر إضافة القطعة للسلة، تأكد من تشغيل خادم البيانات');
    }
  };

  const handleToggleFavorite = async (product: ProductCardItem) => {
    try {
      const added = await FavoritesService.toggleFavorite(
        user?.id ?? null,
        product.id
      );
      toast.info(
        added
          ? `تم حفظ "${product.productName}" في المفضلة`
          : `تمت إزالة "${product.productName}" من المفضلة`
      );
    } catch {
      toast.error('تعذر تحديث قائمة المفضلة');
    }
  };

  useEffect(() => {
    const refreshCount = async () => {
      try {
        const count = await CartService.getCartItemsCount(user?.id ?? null);
        setCartCount(count);
      } catch {
        setCartCount(0);
      }
    };

    refreshCount();
    window.addEventListener('ghyar-cart-updated', refreshCount);
    return () => window.removeEventListener('ghyar-cart-updated', refreshCount);
  }, [user?.id]);

  return {
    isLoading,
    productCards,
    handleAddProductToCart,
    handleToggleFavorite,
    favoriteIds,
    cartCount,
  };
};
