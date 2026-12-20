import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
export interface CartRecord {
  id: number | string;
  user_id: number | string | null;
  guest_session_token: string | null;
  cart_type: 'standard' | 'express_checkout';
  status: 'active' | 'converted' | 'abandoned' | 'merged';
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CartItemRecord {
  id: number | string;
  cart_id: number | string;
  store_id: number | string;
  source_type: 'direct_inventory' | 'rfq_quote_item';
  inventory_id: number | string | null;
  quote_item_id: number | string | null;
  vehicle_config_id: number | string | null;
  selected_fitment_criteria_json: Record<string, unknown> | null;
  quantity: number;
  added_unit_price_yer: number;
  is_selected: boolean;
  is_saved_for_later: boolean;
  created_at: string;
  updated_at: string;
}

export interface AddCartItemInput {
  store_id: number | string;
  source_type?: 'direct_inventory' | 'rfq_quote_item';
  inventory_id?: number | string | null;
  quote_item_id?: number | string | null;
  vehicle_config_id?: number | string | null;
  selected_fitment_criteria_json?: Record<string, unknown> | null;
  quantity: number;
  added_unit_price_yer: number;
}

export interface CartServiceResponse {
  cart: CartRecord;
  item: CartItemRecord;
  guest_session_token: string | null;
}

export interface EnrichedCartItemView extends CartItemRecord {
  partName: string;
  brandName: string;
  oemNumber: string;
  imageUrl?: string;
  currentUnitPriceYer: number;
  b2bUnitPriceYer?: number | null;
  availableQty: number;
  warrantyDays: number;
  priceChangedDiff: number;
  isOutOfStock: boolean;
}

export interface FullCartViewResponse {
  cart: CartRecord | null;
  activeItems: EnrichedCartItemView[];
  savedForLaterItems: EnrichedCartItemView[];
  selectedItems: EnrichedCartItemView[];
  selectedSubtotalYer: number;
  selectedTotalCount: number;
}

export function getOrCreateGuestCartToken(): string {
  if (typeof window === 'undefined') return '';
  const KEY = 'ghyar_guest_cart_token';
  let token = localStorage.getItem(KEY);
  if (!token) {
    token = `gst_${crypto.randomUUID().replace(/-/g, '')}`;
    localStorage.setItem(KEY, token);
  }
  return token;
}

// دالة مساعدة أعلى الملف (خارج CartService)
function notifyCartUpdated(source: 'cart-page' | 'other' = 'other') {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('ghyar-cart-updated', { detail: { source } })
    );
  }
}

export const CartService = {

  
  /** جلب السلة النشطة وبنودها للمستخدم أو الزائر */
  async getActiveCart(
    userId: number | string | null,
    cartType: 'standard' | 'express_checkout' = 'standard'
  ): Promise<{ cart: CartRecord | null; items: CartItemRecord[] }> {
    const guestToken = userId ? null : getOrCreateGuestCartToken();
    if (!userId && !guestToken) return { cart: null, items: [] };

    const query = userId
      ? `user_id=${encodeURIComponent(String(userId))}&cart_type=${cartType}&status=active`
      : `guest_session_token=${encodeURIComponent(String(guestToken))}&cart_type=${cartType}&status=active`;

    const carts = await apiRequest<CartRecord[]>(
      `${API_ENDPOINTS.carts}?${query}`,
      { method: 'GET' }
    );

    if (!Array.isArray(carts) || carts.length === 0) {
      return { cart: null, items: [] };
    }

    const activeCart = carts[0];
    const items = await apiRequest<CartItemRecord[]>(
      `${API_ENDPOINTS.cartItems}?cart_id=${encodeURIComponent(String(activeCart.id))}`,
      { method: 'GET' }
    );

    return {
      cart: activeCart,
      items: Array.isArray(items) ? items : [],
    };
  },

  /** جلب السلة كاملة مع تفاصيل القطع المطلوبة فقط من المخزون */
  async getUserCartWithProducts(
    userId: number | string | null,
    cartType: 'standard' | 'express_checkout' = 'standard'
  ): Promise<FullCartViewResponse> {
    const { cart: activeCart, items: safeItems } = await CartService.getActiveCart(userId, cartType);

    if (!activeCart || safeItems.length === 0) {
      return {
        cart: activeCart,
        activeItems: [],
        savedForLaterItems: [],
        selectedItems: [],
        selectedSubtotalYer: 0,
        selectedTotalCount: 0,
      };
    }

    const uniqueInventoryIds = Array.from(
      new Set(
        safeItems
          .filter(
            (i) => i.source_type === 'direct_inventory' && i.inventory_id != null
          )
          .map((i) => String(i.inventory_id))
      )
    );

    let matchedInventories: any[] = [];
    if (uniqueInventoryIds.length > 0) {
      const idsQuery = uniqueInventoryIds
        .map((id) => `id=${encodeURIComponent(id)}`)
        .join('&');
      const invRes = await apiRequest<any[]>(
        `${API_ENDPOINTS.inventory}?${idsQuery}`,
        { method: 'GET' }
      );
      matchedInventories = Array.isArray(invRes) ? invRes : [];
    }

    const inventoryMap = new Map<string, any>(
      matchedInventories.map((inv) => [String(inv.id), inv])
    );

    const enrichedAll: EnrichedCartItemView[] = safeItems.map((item) => {
      const matchedInv =
        item.inventory_id != null
          ? inventoryMap.get(String(item.inventory_id))
          : undefined;

      const catalog = matchedInv?.catalog ?? {};
      const invDetails = matchedInv?.inventory ?? {};
      const images = Array.isArray(matchedInv?.images) ? matchedInv.images : [];
      const primaryImage =
        images.find((img: any) => img.is_primary)?.image_url ??
        images[0]?.image_url;

      const currentPrice = Number(
        invDetails.selling_price_yer ?? item.added_unit_price_yer
      );
      const availableQty = Number(invDetails.available_qty ?? 10);
const rfqMeta = (item.selected_fitment_criteria_json ?? {}) as Record<string, any>;
const isRfq = item.source_type === 'rfq_quote_item';
      return {
        ...item,
       partName: isRfq
    ? `${rfqMeta.partName ?? 'قطعة عرض تسعير'} (${rfqMeta.rfqCode ?? 'RFQ'})`
    : catalog.name_ar ?? 'قطعة غيار',
brandName: isRfq
    ? rfqMeta.qualityGrade ?? 'عرض تسعير معتمد'
    : invDetails.manufacturer_name ?? 'أصلي',
    oemNumber: isRfq
    ? rfqMeta.oemNumber ?? '—'
    : invDetails.displayed_part_number ?? invDetails.merchant_sku ?? '—',
        imageUrl: primaryImage,
        currentUnitPriceYer: currentPrice,
        b2bUnitPriceYer: invDetails.b2b_price_yer ?? null,
        availableQty,
        warrantyDays: isRfq
    ? Number(rfqMeta.warrantyDays ?? 0)
    : Number(invDetails.warranty_days ?? 0),
        priceChangedDiff: currentPrice - Number(item.added_unit_price_yer),
        isOutOfStock: availableQty <= 0,
      };
    });

    const activeItems = enrichedAll.filter((i) => !i.is_saved_for_later);
    const savedForLaterItems = enrichedAll.filter((i) => i.is_saved_for_later);
    const selectedItems = activeItems.filter(
      (i) => i.is_selected && !i.isOutOfStock
    );

    return {
      cart: activeCart,
      activeItems,
      savedForLaterItems,
      selectedItems,
      selectedSubtotalYer: selectedItems.reduce(
        (sum, i) => sum + i.currentUnitPriceYer * Number(i.quantity || 1),
        0
      ),
      selectedTotalCount: selectedItems.reduce(
        (sum, i) => sum + Number(i.quantity || 1),
        0
      ),
    };
  },

  /** حساب إجمالي عدد القطع في السلة لعرضه في أيقونة الهيدر */
  async getCartItemsCount(userId: number | null | string): Promise<number> {
    const { items } = await CartService.getActiveCart(userId, 'standard');
    return items
      .filter((i) => !i.is_saved_for_later)
      .reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  },

  /** تحديث كمية بند في السلة داخل db.json */
  async updateCartItemQuantity(
    cartItemId: number | string,
    newQuantity: number
  ): Promise<void> {
    if (newQuantity < 1) return;
    await apiRequest(`${API_ENDPOINTS.cartItems}/${cartItemId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        quantity: newQuantity,
        updated_at: new Date().toISOString(),
      }),
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('ghyar-cart-updated'));
    }
  },

  /** حذف بند من السلة داخل db.json */
  async removeCartItem(cartItemId: number | string): Promise<void> {
    await apiRequest(`${API_ENDPOINTS.cartItems}/${cartItemId}`, {
      method: 'DELETE',
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('ghyar-cart-updated'));
    }
  },

  /** إضافة منتج إلى السلة أو زيادة كميته إذا كان موجوداً */
  async AddCartItem(
    userId: number | string | null,
    cartType: 'standard' | 'express_checkout' = 'standard',
    cartItemInput: AddCartItemInput
  ): Promise<CartServiceResponse> {
    const now = new Date().toISOString();
    const guestToken = userId ? null : getOrCreateGuestCartToken();
    const sourceType = cartItemInput.source_type ?? 'direct_inventory';

    const searchQuery = userId
      ? `user_id=${encodeURIComponent(String(userId))}&cart_type=${cartType}&status=active`
      : `guest_session_token=${encodeURIComponent(String(guestToken))}&cart_type=${cartType}&status=active`;

    const existingCarts = await apiRequest<CartRecord[]>(
      `${API_ENDPOINTS.carts}?${searchQuery}`,
      { method: 'GET' }
    );

    let activeCart: CartRecord;

    if (Array.isArray(existingCarts) && existingCarts.length > 0) {
      activeCart = existingCarts[0];
    } else {
      activeCart = await apiRequest<CartRecord>(API_ENDPOINTS.carts, {
        method: 'POST',
        body: JSON.stringify({
          user_id: userId,
          guest_session_token: guestToken,
          cart_type: cartType,
          status: 'active',
          expires_at: userId
            ? null
            : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          created_at: now,
          updated_at: now,
        }),
      });
    }

    const currentItems = await apiRequest<CartItemRecord[]>(
      `${API_ENDPOINTS.cartItems}?cart_id=${encodeURIComponent(String(activeCart.id))}&is_saved_for_later=false`,
      { method: 'GET' }
    );

    const inventoryId =
      sourceType === 'direct_inventory'
        ? (cartItemInput.inventory_id ?? null)
        : null;
    const quoteItemId =
      sourceType === 'rfq_quote_item'
        ? (cartItemInput.quote_item_id ?? null)
        : null;
    const vehicleConfigId = cartItemInput.vehicle_config_id ?? null;

    const existingItem = (Array.isArray(currentItems) ? currentItems : []).find(
      (item) =>
        String(item.store_id) === String(cartItemInput.store_id) &&
        item.source_type === sourceType &&
        String(item.inventory_id ?? '') === String(inventoryId ?? '') &&
        String(item.quote_item_id ?? '') === String(quoteItemId ?? '') &&
        String(item.vehicle_config_id ?? '') === String(vehicleConfigId ?? '')
    );

    let savedItem: CartItemRecord;

    if (existingItem) {
      savedItem = await apiRequest<CartItemRecord>(
        `${API_ENDPOINTS.cartItems}/${existingItem.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            quantity:
              Number(existingItem.quantity) +
              Number(cartItemInput.quantity || 1),
            added_unit_price_yer: cartItemInput.added_unit_price_yer,
            is_selected: true,
            updated_at: now,
          }),
        }
      );
    } else {
      savedItem = await apiRequest<CartItemRecord>(API_ENDPOINTS.cartItems, {
        method: 'POST',
        body: JSON.stringify({
          cart_id: activeCart.id,
          store_id: cartItemInput.store_id,
          source_type: sourceType,
          inventory_id: inventoryId,
          quote_item_id: quoteItemId,
          vehicle_config_id: vehicleConfigId,
          selected_fitment_criteria_json:
            cartItemInput.selected_fitment_criteria_json ?? null,
          quantity: Number(cartItemInput.quantity || 1),
          added_unit_price_yer: cartItemInput.added_unit_price_yer,
          is_selected: true,
          is_saved_for_later: false,
          created_at: now,
          updated_at: now,
        }),
      });
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('ghyar-cart-updated'));
    }

    return {
      cart: activeCart,
      item: savedItem,
      guest_session_token: guestToken,
    };
  },
  /** تبديل تحديد بند واحد للدفع (is_selected) */
  async toggleItemSelected(
    cartItemId: number | string,
    isSelected: boolean,
    source: 'cart-page' | 'other' = 'cart-page'
  ): Promise<void> {
    await apiRequest(`${API_ENDPOINTS.cartItems}/${cartItemId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        is_selected: isSelected,
        updated_at: new Date().toISOString(),
      }),
    });
    notifyCartUpdated(source);
  },

  /** تحديد أو إلغاء تحديد كل بنود متجر معيّن بالتوازي (Promise.all) */
  async toggleMultipleItemsSelected(
    cartItemIds: Array<number | string>,
    isSelected: boolean,
    source: 'cart-page' | 'other' = 'cart-page'
  ): Promise<void> {
    if (cartItemIds.length === 0) return;
    const now = new Date().toISOString();
    await Promise.all(
      cartItemIds.map((id) =>
        apiRequest(`${API_ENDPOINTS.cartItems}/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            is_selected: isSelected,
            updated_at: now,
          }),
        })
      )
    );
    notifyCartUpdated(source);
  },
/** حذف جميع بنود السلة الإلكترونية بعد إتمام الطلب لتصبح فارغة تماماً */
  async clearUserCart(
    userId: number | string | null,
    cartType: 'standard' | 'express_checkout' = 'standard'
  ): Promise<void> {
    const { cart, items } = await CartService.getActiveCart(userId, cartType);

    if (items.length > 0) {
      await Promise.all(
        items.map((item) =>
          apiRequest(`${API_ENDPOINTS.cartItems}/${item.id}`, {
            method: 'DELETE',
          }).catch(() => null)
        )
      );
    }

    if (cart?.id) {
      await apiRequest(`${API_ENDPOINTS.carts}/${cart.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'converted',
          updated_at: new Date().toISOString(),
        }),
      }).catch(() => null);
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('ghyar-cart-updated'));
    }
  },
  /** نقل بند بين السلة النشطة وقسم "محفوظ لوقت لاحق" */
  async toggleSaveForLater(
    cartItemId: number | string,
    isSavedForLater: boolean,
    source: 'cart-page' | 'other' = 'cart-page'
  ): Promise<void> {
    await apiRequest(`${API_ENDPOINTS.cartItems}/${cartItemId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        is_saved_for_later: isSavedForLater,
        is_selected: !isSavedForLater,
        updated_at: new Date().toISOString(),
      }),
    });
    notifyCartUpdated(source);
  },
};