'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, ArrowRight, PackageX } from 'lucide-react';
import StorefrontHeader from '../../../../Components/shared/StorefrontHeader';
import { Footer } from '../../../../Components/layout/Footer';
import { FitmentCheckerBanner } from '../../../../features/products/product-details/components/FitmentCheckerBanner';
import { ProductGallery } from '../../../../features/products/product-details/components/ProductGallery';
import { ProductPurchaseBox } from '../../../../features/products/product-details/components/ProductPurchaseBox';
import { StoreOffersComparison } from '../../../../features/products/product-details/components/StoreOffersComparison';
import { ProductSpecsTabs } from '../../../../features/products/product-details/components/ProductSpecsTabs';
import { ProductDetailsService } from '../../../../features/products/product-details/services/productDetails.service';
import {
  ProductColorOption,
  ProductDetailsData,
  StoreOffer,
  UserSavedRoom,
} from '../../../../features/products/product-details/types';
import { CartService } from '../../../../features/cart/services/cart.services';
import { FavoritesService } from '../../../../features/favorites/favorites.service';
import { useAuthSession } from '../../../../Hooks/UseContext/useAuthSession';
import { useToast } from '../../../../Hooks/UseContext/useToast';
import ProductSections from '../../../../features/products/ProductSections';
import { useLogicProduct_cart_Comonents } from '../../../../features/buyer/buyer-home/components/shared/ٍshared_Logic_cart_and_Products';

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = String(params?.id || '');

  const { user, role } = useAuthSession();
  const { toast } = useToast();
  const isB2B = role === 'workshop';

  const [product, setProduct] = useState<ProductDetailsData | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<StoreOffer | null>(null);
  const [rooms, setRooms] = useState<UserSavedRoom[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  const {
    productCards,
    handleAddProductToCart,
    handleToggleFavorite: handleRelatedFavorite,
  } = useLogicProduct_cart_Comonents();

  useEffect(() => {
    let active = true;
    setIsLoading(true);

    Promise.all([
      ProductDetailsService.getProductById(productId),
      ProductDetailsService.getUserSavedRooms(user?.id ?? null),
      FavoritesService.getFavorites(user?.id ?? null),
    ])
      .then(([details, userRooms, favs]) => {
        if (!active) return;
        setProduct(details);
        setSelectedOffer(details?.defaultOffer ?? null);
        setRooms(userRooms);
        const defRoom = userRooms.find((r) => r.isDefault) || userRooms[0];
        if (defRoom) setSelectedRoomId(defRoom.id);

        if (details) {
          setIsFavorite(
            favs.some((f) => String(f.inventory_id) === String(details.id))
          );
        }
      })
      .catch(() => null)
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId, user?.id]);

  const addItemToCart = async (
    quantity: number,
    selectedColor: ProductColorOption,
    goToCheckout = false
  ) => {
    if (!product || !selectedOffer) return;
    setIsAdding(true);
    try {
      const unitPrice =
        isB2B && selectedOffer.b2bPrice
          ? selectedOffer.b2bPrice
          : selectedOffer.sellingPrice;

      await CartService.AddCartItem(user?.id ?? null, 'standard', {
        store_id: selectedOffer.storeId,
        source_type: 'direct_inventory',
        inventory_id: selectedOffer.inventoryId,
        vehicle_config_id: selectedRoomId || null,
        selected_fitment_criteria_json: {
          color: selectedColor.name,
          colorHex: selectedColor.hex,
          dimensionsText: `${product.dimensionsCm.width}×${product.dimensionsCm.depth}×${product.dimensionsCm.height} سم`,
        },
        quantity,
        added_unit_price_yer: unitPrice,
      });

      if (goToCheckout) {
        router.push('/checkout');
      } else {
        toast.success(`تمت إضافة "${product.nameAr}" إلى السلة بنجاح`);
      }
    } catch {
      toast.error('تعذر إضافة القطعة للسلة، تأكد من تشغيل خادم البيانات');
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!product) return;
    try {
      const added = await FavoritesService.toggleFavorite(
        user?.id ?? null,
        product.id
      );
      setIsFavorite(added);
      toast.info(added ? 'تم حفظ القطعة في المفضلة' : 'تمت إزالة القطعة من المفضلة');
    } catch {
      toast.error('تعذر تحديث قائمة المفضلة');
    }
  };

  const relatedProducts = productCards
    .filter(
      (item) =>
        item.id !== product?.id &&
        (!product || item.categoryId === product.categoryId)
    )
    .slice(0, 4);

  return (
    <main className="min-h-screen bg-[#FAF8F5]" dir="rtl">
      <StorefrontHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
        {isLoading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-6 bg-slate-200 rounded w-64" />
            <div className="h-24 bg-white rounded-2xl border border-[#E5DDD0]" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6 h-96 bg-white rounded-3xl border border-[#E5DDD0]" />
              <div className="lg:col-span-6 h-96 bg-white rounded-3xl border border-[#E5DDD0]" />
            </div>
          </div>
        ) : !product || !selectedOffer ? (
          <div className="bg-white rounded-3xl border border-[#E5DDD0] p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#FAF8F5] text-[#C8922D] flex items-center justify-center mx-auto">
              <PackageX className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-black text-[#141B29]">
              لم يتم العثور على قطعة الأثاث المطلوبة
            </h1>
            <p className="text-sm text-[#64748B]">
              ربما تم تحديث رمز القطعة أو إزالتها من المعرض. يمكنك العودة إلى الكتالوج واستعراض البدائل المتاحة.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141B29] text-white text-sm font-bold"
              >
                <ArrowRight className="w-4 h-4" />
                <span>تصفح الكتالوج الكامل</span>
              </Link>
              <Link
                href="/rfq"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#D4C8B4] text-[#141B29] text-sm font-bold"
              >
                <span>اطلب تفصيلها خصيصاً</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* مسار التنقل Breadcrumb */}
            <nav className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#64748B]">
              <Link href="/" className="hover:text-[#141B29]">
                الرئيسية
              </Link>
              <ChevronLeft className="w-3.5 h-3.5" />
              <Link href="/products" className="hover:text-[#141B29]">
                كتالوج المفروشات
              </Link>
              <ChevronLeft className="w-3.5 h-3.5" />
              <Link
                href={`/products?category=${product.categoryId}`}
                className="hover:text-[#141B29]"
              >
                {product.categoryName}
              </Link>
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="text-[#141B29] line-clamp-1">{product.nameAr}</span>
            </nav>

            {/* فحص ملاءمة الغرفة */}
            <FitmentCheckerBanner
              dimensionsCm={product.dimensionsCm}
              rooms={rooms}
              selectedRoomId={selectedRoomId}
              onSelectRoom={setSelectedRoomId}
            />

            {/* المعرض + صندوق الشراء */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6">
                <ProductGallery
                  media={product.media}
                  productName={product.nameAr}
                  dimensionsCm={product.dimensionsCm}
                  styleName={product.style}
                />
              </div>

              <div className="lg:col-span-6">
                <ProductPurchaseBox
                  product={product}
                  selectedOffer={selectedOffer}
                  isB2B={isB2B}
                  isFavorite={isFavorite}
                  isAdding={isAdding}
                  onAddToCart={(qty, color) => addItemToCart(qty, color, false)}
                  onExpressBuy={(qty, color) => addItemToCart(qty, color, true)}
                  onToggleFavorite={handleToggleFavorite}
                />
              </div>
            </div>

            {/* مقارنة المعارض */}
            <StoreOffersComparison
              offers={product.offers}
              selectedOfferId={selectedOffer.id}
              onSelectOffer={setSelectedOffer}
              isB2B={isB2B}
            />

            {/* المواصفات والضمان والتقييمات */}
            <ProductSpecsTabs
              product={product}
              onReviewAdded={() =>
                setProduct((prev) =>
                  prev ? { ...prev, reviewsCount: prev.reviewsCount + 1 } : prev
                )
              }
            />

            {/* قطع مقترحة مشابهة */}
            {relatedProducts.length > 0 && (
              <div className="pt-4">
                <ProductSections
                  products={relatedProducts}
                  title="قطع مكملة ومتناسقة من نفس القسم"
                  subtitle="اخترنا لك تصاميم متقاربة في الطراز والخامة لتكتمل أناقة غرفتك"
                  layout="grid"
                  showSort={false}
                  pricingMode="auto"
                  onAddToCart={handleAddProductToCart}
                  onToggleFavorite={(p) => handleRelatedFavorite(p)}
                />
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </main>
  );
}
