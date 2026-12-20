'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Gift, Copy, Check, Tag } from 'lucide-react';
import StorefrontHeader from '../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../Components/layout/Footer';
import ProductSections from '../../../features/products/ProductSections';
import { useLogicProduct_cart_Comonents } from '../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';
import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';

interface CouponRecord {
  id: string;
  code: string;
  title: string;
  type: 'percent' | 'fixed' | 'free_shipping';
  value: number;
  min_order_yer: number;
  max_discount_yer: number;
  is_active: boolean;
  expires_at: string;
}

export default function OffersPage() {
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  const {
    isLoading,
    productCards,
    handleAddProductToCart,
    handleToggleFavorite,
  } = useLogicProduct_cart_Comonents();

  useEffect(() => {
    apiRequest<CouponRecord[]>(`${API_ENDPOINTS.coupons}?is_active=true`, {
      method: 'GET',
    })
      .then((rows) => setCoupons(Array.isArray(rows) ? rows : []))
      .catch(() => setCoupons([]));
  }, []);

  const discountedProducts = useMemo(
    () =>
      productCards.filter(
        (p) => typeof p.oldPrice === 'number' && p.oldPrice > p.price
      ),
    [productCards]
  );

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // ignore clipboard restrictions
    }
    setCopied(code);
    setTimeout(() => setCopied(null), 2500);
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="rounded-3xl bg-linear-to-l from-[#141B29] to-[#1E2E46] text-white p-6 sm:p-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C8922D] text-[#141B29] text-xs font-black mb-3">
            <Gift className="w-3.5 h-3.5" />
            العروض وكوبونات الخصم المباشر
          </span>
          <h1 className="text-2xl sm:text-4xl font-black">
            وفّر عند تأثيث منزلك مع خصومات رُوَاق الحصرية
          </h1>
          <p className="text-sm text-slate-300 mt-2">
            كوبونات خصم فعّالة ومرتبطة مباشرة بعملية الدفع في السلة، بالإضافة لأقوى تخفيضات المعارض.
          </p>
        </div>

        {/* بطاقات الكوبونات الفعالة من db.json */}
        {coupons.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-3xl border border-[#E5DDD0] p-5 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs font-black text-[#0F766E] bg-[#EEF6F4] px-2.5 py-1 rounded-lg">
                      <Tag className="w-3.5 h-3.5" />
                      كوبون ساري
                    </span>
                    <span className="text-[11px] text-[#64748B] font-bold">
                      حد أدنى: {c.min_order_yer.toLocaleString('en-US')} ر.ي
                    </span>
                  </div>
                  <h2 className="text-base font-black text-[#141B29]">{c.title}</h2>
                  <p className="text-xs text-[#64748B]">
                    أقصى توفير: {c.max_discount_yer.toLocaleString('en-US')} ر.ي
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => copyCode(c.code)}
                  className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#FDF8EE] border border-dashed border-[#C8922D] text-sm font-black text-[#141B29] hover:bg-[#FAF0D7] transition-colors cursor-pointer"
                >
                  <span className="font-mono tracking-wider">{c.code}</span>
                  {copied === c.code ? (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                      <Check className="w-4 h-4" /> تم النسخ
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-[#9A6F26]">
                      <Copy className="w-4 h-4" /> نسخ الكود
                    </span>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        <ProductSections
          products={discountedProducts.length > 0 ? discountedProducts : productCards}
          isLoading={isLoading}
          title="القطع المشمولة بالتخفيضات الحالية"
          subtitle="استفد من أسعار التصفية والعروض الموسمية مع ضمان المصنع الكامل"
          layout="grid"
          showSort={true}
          pricingMode="auto"
          onAddToCart={handleAddProductToCart}
          onToggleFavorite={(p) => handleToggleFavorite(p)}
        />
      </div>

      <Footer />
    </main>
  );
}
