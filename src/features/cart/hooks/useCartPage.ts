'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthSession } from '../../../Hooks/UseContext/useAuthSession';
import { useToast } from '../../../Hooks/UseContext/useToast';
import { CartService } from '../services/cart.services';
import { BuyerMode, CartItemUI, CartType } from '../types';
import {
  groupCartItemsByStore,
  mapEnrichedItemToUI,
} from '../utils/cartMapper';

export function useCartPage() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuthSession();
  const { toast } = useToast();

  const [cartType, setCartType] = useState<CartType>('standard');
  const [buyerMode, setBuyerMode] = useState<BuyerMode>('b2c');
  const [activeItems, setActiveItems] = useState<CartItemUI[]>([]);
  const [savedItems, setSavedItems] = useState<CartItemUI[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // مؤقتات Debounce لكل بند على حدة لمنع إغراق السيرفر عند الضغط المتكرر على + / -
  type TimerMap = Map<string, ReturnType<typeof setTimeout>>;

// داخل useCartPage():
const qtyTimersRef = useRef<TimerMap>(new Map());

  // ضبط وضع التسعير تلقائياً إذا كان المستخدم ورشة
const userRole =
  (user as { role?: string; user_type?: string; account_type?: string } | null)
    ?.role ??
  (user as { user_type?: string } | null)?.user_type ??
  (user as { account_type?: string } | null)?.account_type;

useEffect(() => {
  if (userRole === 'workshop') {
    setBuyerMode('b2b');
  }
}, [userRole]);
  // تنظيف المؤقتات عند مغادرة الصفحة
  useEffect(() => {
    const timers = qtyTimersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, []);

  const fetchCart = useCallback(async () => {
    if (isAuthLoading) return;
    setIsLoading(true);
    try {
      const res = await CartService.getUserCartWithProducts(
        user?.id ?? null,
        cartType
      );
      setActiveItems(res.activeItems.map(mapEnrichedItemToUI));
      setSavedItems(res.savedForLaterItems.map(mapEnrichedItemToUI));
    } catch {
      toast.error('تعذر تحميل بيانات السلة');
      setActiveItems([]);
      setSavedItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, isAuthLoading, cartType, toast]);

  useEffect(() => {
    fetchCart();

    // نستمع فقط للتحديثات القادمة من خارج صفحة السلة (مثل إضافة منتج من صفحة أخرى)
    const handleExternalUpdate = (e: Event) => {
      const source = (e as CustomEvent)?.detail?.source;
      if (source !== 'cart-page') {
        fetchCart();
      }
    };

    window.addEventListener('ghyar-cart-updated', handleExternalUpdate);
    return () =>
      window.removeEventListener('ghyar-cart-updated', handleExternalUpdate);
  }, [fetchCart]);

  // 1. تحديد/إلغاء تحديد بند واحد (فوري 0ms)
  const handleToggleItemSelect = useCallback(
    async (id: string) => {
      let nextSelected = true;
      setActiveItems((prev) =>
        prev.map((item) => {
          if (item.id === id) {
            nextSelected = !item.isSelected;
            return { ...item, isSelected: nextSelected };
          }
          return item;
        })
      );

      try {
        await CartService.toggleItemSelected(id, nextSelected, 'cart-page');
      } catch {
        // تراجع فوري عند الفشل
        setActiveItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, isSelected: !nextSelected } : item
          )
        );
        toast.error('تعذر تحديث حالة التحديد');
      }
    },
    [toast]
  );

  // 2. تحديد/إلغاء تحديد جميع بنود متجر معيّن دفعة واحدة
  const handleToggleStoreSelect = useCallback(
    async (storeId: string, selectAll: boolean) => {
      const affectedIds: string[] = [];
      setActiveItems((prev) =>
        prev.map((item) => {
          if (item.storeId === storeId && item.isSelected !== selectAll) {
            affectedIds.push(item.id);
            return { ...item, isSelected: selectAll };
          }
          return item;
        })
      );

      if (affectedIds.length === 0) return;

      try {
        await CartService.toggleMultipleItemsSelected(
          affectedIds,
          selectAll,
          'cart-page'
        );
      } catch {
        setActiveItems((prev) =>
          prev.map((item) =>
            affectedIds.includes(item.id)
              ? { ...item, isSelected: !selectAll }
              : item
          )
        );
        toast.error('تعذر تحديث تحديد المتجر');
      }
    },
    [toast]
  );

  // 3. تحديث الكمية فورياً مع Debounce 350ms للسيرفر
  const handleUpdateQty = useCallback(
    (id: string, nextQty: number) => {
      let clampedQty = nextQty;
      let previousQty = 1;

      setActiveItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          previousQty = item.quantity;
          clampedQty = Math.max(1, Math.min(nextQty, item.maxAvailableQty));
          return { ...item, quantity: clampedQty };
        })
      );

      const existingTimer = qtyTimersRef.current.get(id);
      if (existingTimer) clearTimeout(existingTimer);

      const timer = setTimeout(async () => {
        qtyTimersRef.current.delete(id);
        try {
          await CartService.updateCartItemQuantity(id, clampedQty);
        } catch {
          setActiveItems((prev) =>
            prev.map((item) =>
              item.id === id ? { ...item, quantity: previousQty } : item
            )
          );
          toast.error('تعذر حفظ الكمية الجديدة');
        }
      }, 350);

      qtyTimersRef.current.set(id, timer);
    },  
    [toast]
  );

  // 4. حفظ لوقت لاحق (فوري)
  const handleSaveForLater = useCallback(
    async (id: string) => {
      let movedItem: CartItemUI | undefined;
      setActiveItems((prev) => {
        movedItem = prev.find((i) => i.id === id);
        return prev.filter((i) => i.id !== id);
      });

      if (movedItem) {
        const savedCopy = { ...movedItem, isSelected: false, isSavedForLater: true };
        setSavedItems((prev) => [savedCopy, ...prev]);
      }

      try {
        await CartService.toggleSaveForLater(id, true, 'cart-page');
        toast.success('تم نقل القطعة إلى المحفوظات لوقت لاحق');
      } catch {
        if (movedItem) {
          setSavedItems((prev) => prev.filter((i) => i.id !== id));
          setActiveItems((prev) => [movedItem!, ...prev]);
        }
        toast.error('تعذر حفظ القطعة للاحقاً');
      }
    },
    [toast]
  );

  // 5. إعادة من المحفوظات إلى السلة (فوري)
  const handleMoveToCart = useCallback(
    async (id: string) => {
      let movedItem: CartItemUI | undefined;
      setSavedItems((prev) => {
        movedItem = prev.find((i) => i.id === id);
        return prev.filter((i) => i.id !== id);
      });

      if (movedItem) {
        const activeCopy = { ...movedItem, isSelected: true, isSavedForLater: false };
        setActiveItems((prev) => [activeCopy, ...prev]);
      }

      try {
        await CartService.toggleSaveForLater(id, false, 'cart-page');
        toast.success('تمت إعادة القطعة إلى السلة');
      } catch {
        if (movedItem) {
          setActiveItems((prev) => prev.filter((i) => i.id !== id));
          setSavedItems((prev) => [movedItem!, ...prev]);
        }
        toast.error('تعذر إعادة القطعة للسلة');
      }
    },
    [toast]
  );

  // 6. حذف بند نهائياً (فوري)
  const handleRemoveItem = useCallback(
    async (id: string) => {
      const prevActive = activeItems;
      const prevSaved = savedItems;

      setActiveItems((prev) => prev.filter((i) => i.id !== id));
      setSavedItems((prev) => prev.filter((i) => i.id !== id));

      try {
        await CartService.removeCartItem(id);
        toast.success('تم حذف القطعة من السلة');
      } catch {
        setActiveItems(prevActive);
        setSavedItems(prevSaved);
        toast.error('تعذر حذف القطعة');
      }
    },
    [activeItems, savedItems, toast]
  );

  // 7. الحسابات الموحدة والمجمعة حسب المتجر في دورة Memo واحدة
  const computed = useMemo(() => {
    const storeGroups = groupCartItemsByStore(activeItems);

    let selectedCount = 0;
    let subTotal = 0;
    let b2bSavings = 0;
    let shippingTotal = 0;

    const storeBreakdowns: Array<{
      storeId: string;
      storeName: string;
      subTotal: number;
      shippingFee: number;
    }> = [];

    for (const group of storeGroups) {
      let storeSub = 0;
      let storeSelectedCount = 0;

      for (const item of group.items) {
        if (!item.isSelected) continue;
        const qty = item.quantity;
        const regularUnit = item.currentUnitPriceYer;
        const effectiveUnit =
          buyerMode === 'b2b' && item.b2bUnitPriceYer
            ? item.b2bUnitPriceYer
            : regularUnit;

        storeSelectedCount += qty;
        storeSub += effectiveUnit * qty;

        if (buyerMode === 'b2b' && item.b2bUnitPriceYer) {
          b2bSavings += Math.max(0, regularUnit - item.b2bUnitPriceYer) * qty;
        }
      }

      if (storeSelectedCount > 0) {
        const fee =
          storeSub >= group.store.freeShippingThresholdYer
            ? 0
            : group.store.shippingFeeYer;

        selectedCount += storeSelectedCount;
        subTotal += storeSub;
        shippingTotal += fee;

        storeBreakdowns.push({
          storeId: group.store.storeId,
          storeName: group.store.storeName,
          subTotal: storeSub,
          shippingFee: fee,
        });
      }
    }

    const totalActiveUnits = activeItems.reduce((s, i) => s + i.quantity, 0);

    return {
      storeGroups,
      totalActiveUnits,
      selectedCount,
      subTotal,
      b2bSavings,
      shippingTotal,
      storeBreakdowns,
    };
  }, [activeItems, buyerMode]);

  // 8. المتابعة لصفحة الدفع وحجز القطع
  const handleProceedCheckout = useCallback(() => {
    if (computed.selectedCount === 0) {
      toast.error('يرجى تحديد قطعة واحدة على الأقل للمتابعة');
      return;
    }
    router.push(`/checkout?cartType=${cartType}&mode=${buyerMode}`);
  }, [computed.selectedCount, cartType, buyerMode, router, toast]);

  return {
    cartType,
    setCartType,
    buyerMode,
    setBuyerMode,
    activeItems,
    savedItems,
    isLoading,
    fetchCart,
    ...computed,
    handleToggleItemSelect,
    handleToggleStoreSelect,
    handleUpdateQty,
    handleSaveForLater,
    handleMoveToCart,
    handleRemoveItem,
    handleProceedCheckout,
  };
}