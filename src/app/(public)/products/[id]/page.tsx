'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ChevronLeft,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
  Loader2,
  PackageX,
} from 'lucide-react';
import { MOCK_USER_GARAGE } from '../../../../features/products/product-details/data/mockProductDetails';
import {
  BuyerMode,
  StoreOfferItem,
} from '../../../../features/products/product-details/types';
import { FitmentCheckerBanner } from '../../../../features/products/product-details/components/FitmentCheckerBanner';
import { ProductGallery } from '../../../../features/products/product-details/components/ProductGallery';
import { ProductSpecsTabs } from '../../../../features/products/product-details/components/ProductSpecsTabs';
import { ProductPurchaseBox } from '../../../../features/products/product-details/components/ProductPurchaseBox';
import {
  getProductDetailsById,
  ProductDetailsData,
} from '../../../../features/products/product-details/services/productDetails.service';
import { useToast } from '../../../../Hooks/UseContext/useToast';

export default function ProductDetailsPage() {
  const params = useParams();
  const rawId = params?.id;
  const productId = Array.isArray(rawId) ? rawId[0] : rawId;

  const { toast } = useToast();

  const [product, setProduct] = useState<ProductDetailsData | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<StoreOfferItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [selectedCarId, setSelectedCarId] = useState<string>(
    MOCK_USER_GARAGE[0].id
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [buyerMode, setBuyerMode] = useState<BuyerMode>('b2b');
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [copiedOem, setCopiedOem] = useState<boolean>(false);

  useEffect(() => {
    if (!productId) return;

    let isMounted = true;

    async function loadProduct() {
      try {
        setIsLoading(true);
        const data = await getProductDetailsById(productId);

        if (!isMounted) return;

        setProduct(data);
        if (data?.offers?.length) {
          setSelectedOffer(data.offers[0]);
          setQuantity(1);
        }
      } catch (error) {
        console.error('خطأ في جلب تفاصيل القطعة:', error);
        if (isMounted) {
          toast.error('تعذر تحميل بيانات القطعة من الخادم', 'خطأ في الاتصال');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadProduct();
    return () => {
      isMounted = false;
    };
  }, [productId]);

  const activeCar =
    MOCK_USER_GARAGE.find((c) => c.id === selectedCarId) ?? MOCK_USER_GARAGE[0];

  const handleSelectOffer = (offer: StoreOfferItem) => {
    setSelectedOffer(offer);
    setQuantity((prev) => Math.max(1, Math.min(prev, offer.availableQty || 1)));
    toast.info(`تم اختيار عرض (${offer.storeName})`, 'تم تحديث العرض');
  };

  const handleCopyOem = () => {
    if (!product) return;
    navigator.clipboard?.writeText(product.oemNumberDisplay);
    setCopiedOem(true);
    toast.success(`تم نسخ رقم القطعة ${product.oemNumberDisplay}`);
    setTimeout(() => setCopiedOem(false), 1800);
  };

  // حالة التحميل
  if (isLoading) {
    return (
      <div
        className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center gap-3 p-6"
        dir="rtl"
      >
        <Loader2 className="w-9 h-9 animate-spin text-[#0057FF]" />
        <p className="text-sm font-black text-slate-600">
          جاري تحميل تفاصيل القطعة وعروض المتاجر...
        </p>
      </div>
    );
  }

  // حالة عدم وجود القطعة
  if (!product || !selectedOffer) {
    return (
      <div
        className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center gap-4 p-6 text-center"
        dir="rtl"
      >
        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
          <PackageX className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-lg font-black text-slate-900">
            عذراً، لم يتم العثور على هذه القطعة
          </h1>
          <p className="text-xs font-bold text-slate-500 mt-1">
            قد تكون القطعة غير متوفرة حالياً أو تم تحديث رابطها.
          </p>
        </div>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-[#0057FF] hover:bg-blue-700 text-white text-xs font-black transition-colors"
        >
          العودة إلى الرئيسية
        </Link>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F8FAFC] py-4 sm:py-7 pb-28 lg:pb-14"
      dir="rtl"
    >
      <div className="max-w-[1360px] mx-auto px-3.5 sm:px-6 space-y-5">
        {/* 1. مسار التنقل (Breadcrumbs) */}
        <nav
          aria-label="مسار الصفحة"
          className="flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-bold text-slate-500 overflow-x-auto [&::-webkit-scrollbar]:hidden"
        >
          {product.categoryPath.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <Link
                href="/"
                className="hover:text-[#0057FF] transition-colors shrink-0"
              >
                {crumb}
              </Link>
              <ChevronLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </React.Fragment>
          ))}
          <span className="text-[#0F172A] font-black truncate">
            {product.nameAr}
          </span>
        </nav>

        {/* 2. شريط التحقق الفوري من التوافق مع مركبة المستخدم/الورشة */}
        <FitmentCheckerBanner
          selectedCarId={selectedCarId}
          onSelectCar={setSelectedCarId}
        />

        {/* 3. الشبكة الرئيسية: 8 أعمدة للعرض والمواصفات والعروض + 4 أعمدة لصندوق الشراء */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* العمود الأيمن (8 أعمدة) */}
          <div className="lg:col-span-8 space-y-5">
            {/* بطاقة الهوية الرئيسية + معرض الصور */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* معرض الصور والمخطط الهندسي (6 أعمدة) */}
              <div className="md:col-span-6">
                <ProductGallery
                  media={product.media}
                  productName={product.nameAr}
                  oemNumber={product.oemNumberDisplay}
                />
              </div>

              {/* بطاقة التعريف والوضوح الهندسي (6 أعمدة) */}
              <div className="md:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#0A1128] text-[#FDE047] text-[11px] font-black">
                    {product.oemManufacturer}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    كتالوج معتمد
                  </span>
                </div>

                <div>
                  <h1 className="text-[19px] sm:text-[22px] font-black text-[#0F172A] leading-snug">
                    {product.nameAr}
                  </h1>
                  <p
                    dir="ltr"
                    className="text-xs font-bold text-slate-400 text-right mt-1"
                  >
                    {product.nameEn}
                  </p>
                </div>

                {/* صندوق رقم الوكالة OEM القابل للنسخ */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[10.5px] font-bold text-slate-400">
                      رقم القطعة المعياري (OEM Number)
                    </span>
                    <span
                      dir="ltr"
                      className="font-mono text-[15px] font-black text-[#0057FF]"
                    >
                      {product.oemNumberDisplay}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyOem}
                    className="h-9 px-3 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-slate-700 hover:text-[#0057FF] text-[11.5px] font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedOem ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>نُسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ الرقم</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-[12.5px] font-bold text-slate-600 leading-relaxed">
                  {product.shortSummary}
                </p>

                {/* ملخص سريع لأهم 3 مواصفات */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  {product.technicalSpecs.slice(0, 3).map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-[12px]"
                    >
                      <span className="font-bold text-slate-400">
                        {item.label}:
                      </span>
                      <span className="font-black text-slate-800">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="bg-blue-50/70 border border-blue-200/70 rounded-2xl p-3 flex items-center gap-2 text-[11.5px] font-extrabold text-blue-950">
                  <Sparkles className="w-4 h-4 text-[#0057FF] shrink-0" />
                  <span>
                    الكمية القياسية المطلوبة للمركبة الواحدة:{' '}
                    <strong>{product.requiredQtyPerVehicle} طقم كامل</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* تبويبات المواصفات والسيارات والأرقام البديلة والتقييمات */}
            <ProductSpecsTabs product={product} />
          </div>

          {/* العمود الأيسر (4 أعمدة): صندوق الشراء الثابت */}
          <div className="lg:col-span-4">
            <ProductPurchaseBox
              offer={selectedOffer}
              quantity={quantity}
              buyerMode={buyerMode}
              isFavorite={isFavorite}
              isCarCompatible={activeCar.isCompatible}
              onBuyerModeChange={setBuyerMode}
              onQuantityChange={(next) =>
                setQuantity(
                  Math.max(1, Math.min(next, selectedOffer.availableQty || 1))
                )
              }
              onAddToCart={() =>
                toast.success(
                  `تمت إضافة (${quantity} × ${product.nameAr}) من ${selectedOffer.storeName} إلى السلة`,
                  'أُضيف للسلة بنجاح'
                )
              }
              onExpressBuy={() =>
                toast.info(
                  'جاري فتح مسار الشراء الفوري وحجز القطعة لمدة 15 دقيقة',
                  'معاينة الشراء الفوري'
                )
              }
              onToggleFavorite={() => {
                setIsFavorite((p) => !p);
                toast.info(
                  !isFavorite
                    ? 'تم حفظ القطعة في قائمة المفضلة'
                    : 'تمت إزالة القطعة من المفضلة'
                );
              }}
              onShare={() => {
                navigator.clipboard?.writeText(window.location.href);
                toast.success('تم نسخ رابط القطعة لمشاركته مع الورشة أو العميل');
              }}
              onRequestRfq={() =>
                toast.info(
                  'سيتم فتح نموذج طلب تسعيرة جملة (RFQ) لهذه القطعة',
                  'طلب تسعير خاص'
                )
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}