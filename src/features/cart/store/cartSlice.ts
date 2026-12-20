import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  AddCartItemInput,
  CartItemRecord,
  CartRecord,
  CartService,
  EnrichedCartItemView,
  FullCartViewResponse,
} from '../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';
import type { RootState } from '../../../store/store';

export type CartType = 'standard' | 'express_checkout';
export type BuyerPricingMode = 'b2c' | 'b2b';

export interface CartSliceState {
  cartType: CartType;
  buyerMode: BuyerPricingMode;
  cart: CartRecord | null;
  activeItems: EnrichedCartItemView[];
  savedForLaterItems: EnrichedCartItemView[];
  selectedItems: EnrichedCartItemView[];
  selectedSubtotalYer: number;
  selectedTotalCount: number;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
}

const initialState: CartSliceState = {
  cartType: 'standard',
  buyerMode: 'b2c',
  cart: null,
  activeItems: [],
  savedForLaterItems: [],
  selectedItems: [],
  selectedSubtotalYer: 0,
  selectedTotalCount: 0,
  isLoading: false,
  isMutating: false,
  error: null,
};

function applyCartResponse(state: CartSliceState, payload: FullCartViewResponse) {
  state.cart = payload.cart;
  state.activeItems = payload.activeItems;
  state.savedForLaterItems = payload.savedForLaterItems;
  state.selectedItems = payload.selectedItems;
  state.selectedSubtotalYer = payload.selectedSubtotalYer;
  state.selectedTotalCount = payload.selectedTotalCount;
}

export const fetchUserCart = createAsyncThunk<
  FullCartViewResponse,
  { userId: number | string | null; cartType?: CartType },
  { rejectValue: string }
>('cart/fetchUserCart', async ({ userId, cartType = 'standard' }, { rejectWithValue }) => {
  try {
    return await CartService.getUserCartWithProducts(userId, cartType);
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'تعذر جلب بيانات السلة'
    );
  }
});

export const addItemToCart = createAsyncThunk<
  FullCartViewResponse,
  {
    userId: number | string | null;
    cartType?: CartType;
    itemInput: AddCartItemInput;
  },
  { rejectValue: string }
>(
  'cart/addItemToCart',
  async ({ userId, cartType = 'standard', itemInput }, { rejectWithValue }) => {
    try {
      await CartService.AddCartItem(userId, cartType, itemInput);
      return await CartService.getUserCartWithProducts(userId, cartType);
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'تعذر إضافة القطعة إلى السلة'
      );
    }
  }
);

export const updateCartItemQty = createAsyncThunk<
  FullCartViewResponse,
  {
    userId: number | string | null;
    cartType?: CartType;
    cartItemId: number | string;
    newQuantity: number;
  },
  { rejectValue: string }
>(
  'cart/updateCartItemQty',
  async (
    { userId, cartType = 'standard', cartItemId, newQuantity },
    { rejectWithValue }
  ) => {
    try {
      await CartService.updateCartItemQuantity(cartItemId, newQuantity);
      return await CartService.getUserCartWithProducts(userId, cartType);
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'تعذر تحديث الكمية في السلة'
      );
    }
  }
);

export const deleteCartItem = createAsyncThunk<
  FullCartViewResponse,
  {
    userId: number | string | null;
    cartType?: CartType;
    cartItemId: number | string;
  },
  { rejectValue: string }
>(
  'cart/deleteCartItem',
  async ({ userId, cartType = 'standard', cartItemId }, { rejectWithValue }) => {
    try {
      await CartService.removeCartItem(cartItemId);
      return await CartService.getUserCartWithProducts(userId, cartType);
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'تعذر حذف القطعة من السلة'
      );
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartType(state, action: PayloadAction<CartType>) {
      state.cartType = action.payload;
    },
    setBuyerMode(state, action: PayloadAction<BuyerPricingMode>) {
      state.buyerMode = action.payload;
    },
    clearCartError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserCart.fulfilled, (state, action) => {
        state.isLoading = false;
        applyCartResponse(state, action.payload);
      })
      .addCase(fetchUserCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'حدث خطأ أثناء تحميل السلة';
      })

      .addCase(addItemToCart.pending, (state) => {
        state.isMutating = true;
        state.error = null;
      })
      .addCase(addItemToCart.fulfilled, (state, action) => {
        state.isMutating = false;
        applyCartResponse(state, action.payload);
      })
      .addCase(addItemToCart.rejected, (state, action) => {
        state.isMutating = false;
        state.error = action.payload ?? 'تعذر إضافة القطعة إلى السلة';
      })

      .addCase(updateCartItemQty.pending, (state) => {
        state.isMutating = true;
        state.error = null;
      })
      .addCase(updateCartItemQty.fulfilled, (state, action) => {
        state.isMutating = false;
        applyCartResponse(state, action.payload);
      })
      .addCase(updateCartItemQty.rejected, (state, action) => {
        state.isMutating = false;
        state.error = action.payload ?? 'تعذر تحديث الكمية';
      })

      .addCase(deleteCartItem.pending, (state) => {
        state.isMutating = true;
        state.error = null;
      })
      .addCase(deleteCartItem.fulfilled, (state, action) => {
        state.isMutating = false;
        applyCartResponse(state, action.payload);
      })
      .addCase(deleteCartItem.rejected, (state, action) => {
        state.isMutating = false;
        state.error = action.payload ?? 'تعذر حذف العنصر';
      });
  },
});

export const { setCartType, setBuyerMode, clearCartError } = cartSlice.actions;

// Selectors واضحة للقراءة في المكونات
export const selectCartState = (state: RootState) => state.cart;
export const selectCartBadgeCount = (state: RootState) =>
  state.cart.activeItems.reduce(
    (sum: number, item: CartItemRecord) => sum + Number(item.quantity || 0),
    0
  );
export const selectBuyerMode = (state: RootState) => state.cart.buyerMode;
export const selectCartType = (state: RootState) => state.cart.cartType;

export default cartSlice.reducer;