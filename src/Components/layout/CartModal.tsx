'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuthSession } from '../../Hooks/UseContext/useAuthSession';
import {
  CartService,
  EnrichedCartItemView,
} from '../../features/cart/services/cart.services';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartModal = ({ isOpen, onClose }: CartModalProps) => {
  const { user, isLoading: isAuthLoading } = useAuthSession();
  const [products, setProducts] = useState<EnrichedCartItemView[]>([]);
  const [isLoadingCart, setIsLoadingCart] = useState(false);

  // جلب سلة المستخدم الحالي أو الزائر من db.json
  const fetchUserCart = useCallback(async () => {
    if (isAuthLoading) return;
    setIsLoadingCart(true);
    try {
      const data = await CartService.getUserCartWithProducts(
        user?.id ?? null,
        'standard'
      );
      setProducts(data.activeItems);
    } catch {
      setProducts([]);
    } finally {
      setIsLoadingCart(false);
    }
  }, [user?.id, isAuthLoading]);

  // إعادة الجلب عند فتح النافذة أو تغير المستخدم أو تحديث السلة
  useEffect(() => {
    if (!isOpen) return;
    fetchUserCart();

    window.addEventListener('ghyar-cart-updated', fetchUserCart);
    return () => window.removeEventListener('ghyar-cart-updated', fetchUserCart);
  }, [isOpen, fetchUserCart]);

  // إغلاق النافذة بمفتاح Escape ومنع تمرير الصفحة الخلفية
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const updateQuantity = async (
    id: number | string,
    newQuantity: number
  ) => {
    if (newQuantity < 1) return;
    // تحديث فوري للواجهة (Optimistic UI)
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, quantity: newQuantity } : p))
    );
    await CartService.updateCartItemQuantity(id, newQuantity);
  };

  const removeProduct = async (id: number | string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    await CartService.removeCartItem(id);
  };

  const totalItemsCount = products.reduce(
    (sum, p) => sum + Number(p.quantity || 0),
    0
  );
  const subTotal = products.reduce(
    (sum, p) => sum + p.currentUnitPriceYer * p.quantity,
    0
  );
  const vat = Math.round(subTotal * 0.05);
  const total = subTotal + vat;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center lg:items-start justify-center lg:justify-end sm:p-4 lg:pt-24 lg:pl-16 bg-slate-950/50 backdrop-blur-[2px] transition-all duration-300"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:w-[420px] max-h-[90dvh] sm:max-h-[85vh] flex flex-col rounded-t-[28px] sm:rounded-2xl shadow-2xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-5 relative animate-in fade-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-3 sm:hidden shrink-0" />

        {/* الهيدر */}
        <div className="flex justify-between items-center mb-4 shrink-0">
          <h2 className="text-lg sm:text-xl font-black text-slate-800 flex items-center gap-2">
            <span>سلة المشتريات</span>
            <span className="text-xs sm:text-sm font-extrabold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
              {totalItemsCount}
            </span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 text-slate-400 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-full flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* قائمة المنتجات */}
        <div className="flex-1 overflow-y-auto pl-1 pb-2 space-y-3 scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {isLoadingCart ? (
            <div className="flex flex-col items-center justify-center py-14 text-slate-400 gap-2">
              <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
              <span className="text-xs font-bold">جاري تحميل السلة...</span>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="text-slate-700 font-black text-base mb-1">
                سلة المشتريات فارغة
              </p>
              <p className="text-slate-400 text-xs font-bold mb-5">
                ابدأ بإضافة قطع الغيار المطلوبة لسيارتك
              </p>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-black hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <span>تصفح قطع الغيار</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          ) : (
            products.map((product) => (
              <div
                key={product.id}
                className="border border-slate-200/90 rounded-2xl p-3.5 relative bg-white transition-all hover:border-slate-300 shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => removeProduct(product.id)}
                  aria-label={`حذف ${product.partName}`}
                  className="absolute top-3.5 left-3.5 w-8 h-8 bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>

                <div className="flex gap-3.5">
                  <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center shrink-0 border border-slate-100 overflow-hidden text-2xl">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.partName}
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      '⚙️'
                    )}
                  </div>

                  <div className="flex flex-col justify-between flex-1 min-w-0">
                    <div>
                      <h3 className="font-extrabold text-slate-800 text-[13.5px] sm:text-[14px] leading-snug mb-1 pl-9 line-clamp-1">
                        {product.partName}
                      </h3>
                      <p
                        dir="ltr"
                        className="text-[11px] text-slate-400 font-bold font-mono text-right"
                      >
                        MPN: {product.oemNumber}
                      </p>
                    </div>

                    <div className="flex justify-between items-center mt-3 gap-2">
                      <div className="flex items-center border border-slate-200 rounded-xl h-8 overflow-hidden bg-slate-50">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, product.quantity - 1)
                          }
                          aria-label="تقليل الكمية"
                          className="w-8 h-full flex items-center justify-center text-slate-600 hover:bg-slate-200/70 transition-colors cursor-pointer"
                        >
                          <Minus size={13} />
                        </button>
                        <div className="w-8 h-full flex items-center justify-center font-black text-[13px] text-slate-800 bg-white border-x border-slate-200">
                          {product.quantity}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, product.quantity + 1)
                          }
                          aria-label="زيادة الكمية"
                          className="w-8 h-full flex items-center justify-center text-slate-600 hover:bg-slate-200/70 transition-colors cursor-pointer"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <div className="font-black text-slate-900 text-[14px]">
                        {(
                          product.currentUnitPriceYer * product.quantity
                        ).toLocaleString()}{' '}
                        <span className="text-[10.5px] text-slate-500 font-bold">
                          ر.ي
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* الفوتر */}
        {products.length > 0 && (
          <div className="shrink-0 mt-2 bg-white pt-3 border-t-[1.5px] border-dashed border-slate-200">
            <div className="space-y-1.5 mb-3 px-1">
              <div className="flex justify-between items-center text-[12px]">
                <span className="text-slate-500 font-bold">المجموع الفرعي</span>
                <span className="font-extrabold text-slate-800">
                  {subTotal.toLocaleString()} ر.ي
                </span>
              </div>
              <div className="flex justify-between items-center text-[12px]">
                <span className="text-slate-500 font-bold">الضريبة (5%)</span>
                <span className="font-extrabold text-slate-800">
                  {vat.toLocaleString()} ر.ي
                </span>
              </div>
            </div>

            <div className="bg-[#FFF4ED] rounded-xl p-3 flex justify-between items-center mb-3.5 border border-orange-100">
              <span className="font-black text-slate-800 text-[14px] sm:text-[15px]">
                الإجمالي
              </span>
              <span className="font-black text-slate-900 text-base sm:text-lg tracking-tight">
                {total.toLocaleString()} <span className="text-xs">ر.ي</span>
              </span>
            </div>

            <div className="flex gap-2.5">
              <Link
                href="/cart"
                onClick={onClose}
                className="flex-1 h-11 sm:h-12 bg-white border-[1.5px] border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-black text-[13px] flex items-center justify-center transition-all shadow-2xs"
              >
                عرض السلة
              </Link>
              <Link
                href="/checkout"
                onClick={onClose}
                className="flex-1 h-11 sm:h-12 bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white rounded-xl font-black text-[13px] flex items-center justify-center shadow-lg shadow-orange-500/25 active:scale-[0.98] transition-all"
              >
                إتمام الدفع
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartModal;