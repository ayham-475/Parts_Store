'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingCart,
  Eye,
  Sparkles,
  Package,
  ArrowLeft,
  ShieldCheck,
  Clock,
  Store,
} from 'lucide-react';
import { useAuthSession } from '../../Hooks/UseContext/useAuthSession';
import { addProductService } from '../inventory/services/invontory.services';

export type ProductSortOption = 'default' | 'newest' | 'price_asc' | 'price_desc';

export interface ProductCardItem {
  id: string;
  brand: string;
  productName: string;
  mpn: string;
  /** سعر البيع للأفراد (B2C) */
  price: number;
  /** سعر الجملة للورش المعتمدة (B2B) */
  b2bPrice?: number;
  /** السعر قبل الخصم للعرض الترويجي (اختياري) */
  oldPrice?: number;
  imageUrl?: string;
  inStock: boolean;
  availableQty?: number;
  /** شارة مخصصة أعلى البطاقة (مثل: متوافق 100%، الأكثر طلباً، أصلي وكالة) */
  badgeText?: string;
  badgeTone?: 'emerald' | 'blue' | 'amber' | 'rose';
  qualityLabel?: string;
  storeName?: string;
  prepTimeText?: string;
  warrantyDays?: number;
  isFavorite?: boolean;
}

export interface ProductSectionsProps {
  /** اختياري: إذا مُرّرت تُعرض مباشرة، وإذا تُركت تُجلب تلقائياً من الخدمة/JSON */
  products?: ProductCardItem[];
  /** دالة فلترة اختيارية عند الجلب التلقائي */
  filterProducts?: (item: ProductCardItem) => boolean;
  /** عنوان القسم الرئيسي */
  title?: string;
  /** وصف فرعي مختصر تحت العنوان */
  subtitle?: string;
  /** شارة صغيرة فوق أو بجانب العنوان (مثل: أسعار B2B مفعّلة) */
  eyebrow?: string;
  /** أيقونة مخصصة للقسم */
  icon?: React.ReactNode;
  /** لون خلفية مربع الأيقونة */
  iconContainerClass?: string;
  /** لون خلفية القسم بالكامل */
  sectionBgClass?: string;
  /** رابط عرض المزيد */
  viewAllHref?: string;
  viewAllLabel?: string;
  /** مسار صفحة تفاصيل المنتج (الافتراضي /products) */
  productBasePath?: string;
  /** نمط عرض البطاقات: شريط أفقي منزلق أو شبكة متجاوبة */
  layout?: 'carousel' | 'grid';
  /** إظهار أو إخفاء قائمة الترتيب */
  showSort?: boolean;
  /** تحديد نمط التسعير: auto يقرأ صلاحية المستخدم تلقائياً */
  pricingMode?: 'auto' | 'b2c' | 'b2b';
  /** نص زر الإضافة للسلة */
  addToCartLabel?: string;
  /** حالة التحميل والرسالة عند الفراغ */
  isLoading?: boolean;
  emptyMessage?: string;
  /** محتوى إضافي اختياري في ترويسة القسم */
  headerExtra?: React.ReactNode;
  /** أحداث تفاعلية اختيارية */
  onAddToCart?: (product: ProductCardItem) => void;
  onToggleFavorite?: (product: ProductCardItem, nextFavorite: boolean) => void;
}

const QUALITY_MAP: Record<string, string> = {
  OES_Genuine: 'أصلي وكالة',
  OEM: 'أصلي OEM',
  Premium_Aftermarket: 'بديل ممتاز',
  Standard_Aftermarket: 'تجاري',
};

/** دالة مساعدة تحوّل كائنات المخزون (سواء المجمّعة من الـ JSON أو المسطّحة) إلى ProductCardItem */
export function mapInventoryToProductCards(
  items: Array<Record<string, any>>
): ProductCardItem[] {
  const safeList = Array.isArray(items) ? items : [];

  return safeList.map((raw) => {
    const catalog = raw?.catalog ?? {};
    const inv = raw?.inventory ?? raw ?? {};
    const images = Array.isArray(raw?.images) ? raw.images : [];
    const firstImage =
      typeof images[0] === 'string' ? images[0] : images[0]?.image_url;

    const qty = Number(inv.available_qty ?? raw.availableQty ?? 0);
    const qualityCode = inv.quality_grade ?? raw.qualityGrade;
    const oem =
      inv.displayed_part_number ??
      raw.oemNumber ??
      inv.merchant_sku ??
      raw.sku ??
      '—';

    return {
      id: String(raw.id ?? ''),
      brand:
        inv.manufacturer_name ??
        raw.manufacturer ??
        catalog.category_name ??
        raw.category ??
        'غيار',
      productName: catalog.name_ar ?? raw.name ?? 'قطعة غيار',
      mpn: oem && oem !== '—' ? oem : String(inv.merchant_sku ?? raw.sku ?? '—'),
      price: Number(inv.selling_price_yer ?? raw.unitPrice ?? 0),
      b2bPrice:
        inv.b2b_price_yer !== null && inv.b2b_price_yer !== undefined
          ? Number(inv.b2b_price_yer)
          : raw.b2bPrice,
      imageUrl: firstImage,
      inStock: qty > 0,
      availableQty: qty,
      qualityLabel: qualityCode
        ? QUALITY_MAP[qualityCode] || String(qualityCode)
        : undefined,
      warrantyDays: Number(inv.warranty_days ?? raw.warrantyDays ?? 0) || undefined,
    };
  });
}

const BADGE_TONES = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-blue-50 text-[#0057FF] border-blue-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
};

// ==========================================
// 1. بطاقة المنتج الديناميكية (ProductCard)
// ==========================================
interface InternalCardProps {
  product: ProductCardItem;
  isWorkshopPricing: boolean;
  productBasePath: string;
  addToCartLabel?: string;
  isGrid: boolean;
  onAddToCart?: (product: ProductCardItem) => void;
  onToggleFavorite?: (product: ProductCardItem, nextFavorite: boolean) => void;
}

export const ProductCard = ({
  product,
  isWorkshopPricing,
  productBasePath,
  addToCartLabel,
  isGrid,
  onAddToCart,
  onToggleFavorite,
}: InternalCardProps) => {
  const [isFavorite, setIsFavorite] = useState(Boolean(product.isFavorite));

  const hasB2BDiscount =
    isWorkshopPricing &&
    product.b2bPrice !== undefined &&
    product.b2bPrice > 0 &&
    product.b2bPrice < product.price;

  const displayPrice = hasB2BDiscount ? product.b2bPrice! : product.price;
  const crossedOutPrice = hasB2BDiscount ? product.price : product.oldPrice;
  const b2bSaving = hasB2BDiscount ? product.price - product.b2bPrice! : 0;

  const detailsUrl = `${productBasePath.replace(/\/+$/, '')}/${product.id}`;

  const handleFavoriteClick = () => {
    const next = !isFavorite;
    setIsFavorite(next);
    onToggleFavorite?.(product, next);
  };

  return (
    <div
      dir="rtl"
      className={`relative flex flex-col bg-white rounded-2xl border border-zinc-200 hover:border-[#DC2626]/50 hover:shadow-[0_14px_32px_-8px_rgba(24,24,27,0.12)] transition-all duration-300 overflow-hidden text-right ${
        isGrid
          ? 'w-full'
          : 'w-[225px] sm:w-[245px] md:w-[258px] shrink-0 snap-start'
      }`}
    >
      {/* زر المفضلة */}
      <button
        type="button"
        onClick={handleFavoriteClick}
        aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
        className={`absolute top-3 left-3 w-8 h-8 rounded-full border flex items-center justify-center transition-all z-10 shadow-xs cursor-pointer active:scale-90 ${
          isFavorite
            ? 'bg-red-50 border-red-200 text-red-500'
            : 'bg-white/95 border-slate-100 text-slate-400 hover:text-red-500 hover:border-red-200'
        }`}
      >
        <Heart size={15} className={isFavorite ? 'fill-red-500' : ''} />
      </button>

      {/* الشارة العلوية اليمنى (التوفر / التوافق / توفير الورش) */}
      <div className="absolute top-3 right-3 z-10 flex flex-col items-start gap-1">
        {!product.inStock ? (
          <span className="bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-extrabold px-2 py-0.5 rounded-md">
            نفدت الكمية
          </span>
        ) : b2bSaving > 0 ? (
          <span className="bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs">
            وفّر {b2bSaving.toLocaleString()} ر.ي
          </span>
        ) : product.badgeText ? (
          <span
            className={`border text-[10px] font-black px-2 py-0.5 rounded-md ${
              BADGE_TONES[product.badgeTone ?? 'emerald']
            }`}
          >
            {product.badgeText}
          </span>
        ) : null}
      </div>

      {/* مساحة الصورة */}
      <Link
        href={detailsUrl}
        className="relative w-full h-[140px] sm:h-[156px] p-4 flex items-center justify-center bg-slate-50/50 group overflow-hidden"
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.productName}
            loading="lazy"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <Package
            size={44}
            strokeWidth={1.5}
            className="text-slate-300 group-hover:scale-105 transition-transform duration-300"
          />
        )}
      </Link>

      {/* تفاصيل المنتج */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-grow border-t border-zinc-100">
        {/* الماركة + درجة الجودة */}
        <div className="flex items-center justify-between gap-1.5 mb-1">
          <span
            dir="ltr"
            className="text-[#DC2626] font-black text-[10.5px] tracking-wider uppercase truncate"
          >
            {product.brand}
          </span>
          {product.qualityLabel && (
            <span className="px-1.5 py-0.5 rounded bg-zinc-100 text-[#18181B] text-[9.5px] font-black shrink-0 border border-zinc-200/70">
              {product.qualityLabel}
            </span>
          )}
        </div>

        {/* اسم المنتج */}
        <Link href={detailsUrl}>
          <h3 className="text-[#18181B] hover:text-[#DC2626] font-extrabold text-[12.5px] sm:text-[13.5px] leading-snug mb-2 line-clamp-2 min-h-[36px] transition-colors">
            {product.productName}
          </h3>
        </Link>

        {/* رقم القطعة OEM */}
        <div className="flex items-center justify-start gap-1.5 mb-2.5">
          <span className="text-slate-400 text-[10.5px] font-bold">OEM:</span>
          <span
            dir="ltr"
            className="bg-slate-100 text-slate-700 text-[10.5px] font-bold px-2 py-0.5 rounded font-mono truncate"
          >
            {product.mpn}
          </span>
        </div>

        {/* معلومات المتجر / التجهيز / الضمان */}
        {(product.storeName || product.prepTimeText || product.warrantyDays) && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] font-bold text-slate-500 mb-3">
            {product.storeName && (
              <span className="inline-flex items-center gap-1 truncate max-w-full">
                <Store size={11} className="text-slate-400 shrink-0" />
                <span className="truncate">{product.storeName}</span>
              </span>
            )}
            {product.prepTimeText && (
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <Clock size={11} className="shrink-0" />
                <span>{product.prepTimeText}</span>
              </span>
            )}
            {product.warrantyDays ? (
              <span className="inline-flex items-center gap-0.5 text-blue-600">
                <ShieldCheck size={11} className="shrink-0" />
                <span>ضمان {product.warrantyDays} يوم</span>
              </span>
            ) : null}
          </div>
        )}

        <div className="h-px w-full bg-slate-100 mb-3 mt-auto" />

        {/* كتلة الأسعار المتكيفة (أفراد B2C vs ورش B2B) */}
        <div className="mb-3.5 flex flex-col items-start">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span
              dir="ltr"
              className="text-slate-900 font-black text-[20px] sm:text-[22px] tracking-tight leading-none"
            >
              {displayPrice.toLocaleString()}
            </span>
            <span className="text-slate-700 font-bold text-xs">ر.ي</span>
            {hasB2BDiscount && (
              <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[9.5px] font-black">
                سعر الورشة
              </span>
            )}
          </div>

          {crossedOutPrice !== undefined && crossedOutPrice > displayPrice && (
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1">
              <span>{hasB2BDiscount ? 'سعر الأفراد:' : 'بدلاً من:'}</span>
              <span dir="ltr" className="font-bold line-through">
                {crossedOutPrice.toLocaleString()} ر.ي
              </span>
            </div>
          )}

          {isWorkshopPricing &&
            product.availableQty !== undefined &&
            product.inStock && (
              <span className="text-[10px] font-extrabold text-slate-500 mt-1">
                المتوفر بالمستودع: {product.availableQty} قطعة
              </span>
            )}
        </div>

        {/* أزرار الإجراء */}
        <div className="flex items-center gap-2">
          {product.inStock ? (
            <button
              type="button"
              onClick={() => onAddToCart?.(product)}
              className="flex-1 h-[40px] rounded-xl flex items-center justify-center gap-1.5 px-3 transition-all active:scale-[0.98] cursor-pointer shadow-xs bg-[#18181B] hover:bg-[#DC2626] text-white"
            >
              <ShoppingCart size={15} />
              <span className="text-[12px] font-extrabold truncate">
                {addToCartLabel ?? 'أضف للسلة'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="flex-1 h-[40px] bg-zinc-100 text-zinc-400 rounded-xl flex items-center justify-center gap-1.5 px-3 cursor-not-allowed"
            >
              <ShoppingCart size={15} />
              <span className="text-[12px] font-bold">غير متوفر</span>
            </button>
          )}

          <Link
            href={detailsUrl}
            aria-label={`معاينة ${product.productName}`}
            className="w-[40px] h-[40px] rounded-xl border border-zinc-200 bg-white flex items-center justify-center text-zinc-500 hover:text-[#DC2626] hover:border-red-200 hover:bg-red-50/50 transition-colors shrink-0"
          >
            <Eye size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 2. المكون الرئيسي الديناميكي (ProductSections)
// ==========================================
export default function ProductSections({
  products: externalProducts,
  filterProducts,
  title = 'القطع المضافة حديثاً',
  subtitle = 'أحدث قطع الغيار الأصلية والبديلة المتوفرة في المتجر',
  eyebrow,
  icon,
  iconContainerClass = 'bg-red-50 text-[#DC2626]',
  sectionBgClass = 'bg-[#F4F4F5]',
  viewAllHref,
  viewAllLabel = 'عرض الكل',
  productBasePath = '/products',
  layout = 'carousel',
  showSort = true,
  pricingMode = 'auto',
  addToCartLabel,
  isLoading: externalLoading,
  emptyMessage = 'لا توجد قطع غيار معروضة في هذا القسم حالياً.',
  headerExtra,
  onAddToCart,
  onToggleFavorite,
}: ProductSectionsProps) {
  const { permissions, role } = useAuthSession();
  const [fetchedProducts, setFetchedProducts] = useState<ProductCardItem[]>([]);
  const [internalLoading, setInternalLoading] = useState<boolean>(
    !Array.isArray(externalProducts)
  );
  const [sortBy, setSortBy] = useState<ProductSortOption>('default');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // الجلب التلقائي من الـ JSON/الخدمة عند عدم تمرير مصفوفة products من الخارج
  useEffect(() => {
    if (Array.isArray(externalProducts)) {
      setInternalLoading(false);
      return;
    }

    let isMounted = true;

    async function fetchProductsFromJson() {
      try {
        setInternalLoading(true);
        const response = await addProductService.GetInvontries();
        const rawArray = Array.isArray(response)
          ? response
          : Array.isArray((response as { data?: any[] })?.data)
          ? (response as { data: any[] }).data
          : [];

        const mapped = mapInventoryToProductCards(rawArray);
        const filtered = filterProducts ? mapped.filter(filterProducts) : mapped;

        if (isMounted) {
          setFetchedProducts(filtered);
        }
      } catch (error) {
        console.error('تعذر جلب المنتجات للقسم:', error);
        if (isMounted) setFetchedProducts([]);
      } finally {
        if (isMounted) setInternalLoading(false);
      }
    }

    fetchProductsFromJson();
    return () => {
      isMounted = false;
    };
  }, [externalProducts, filterProducts]);

  const activeProducts = Array.isArray(externalProducts)
    ? externalProducts
    : fetchedProducts;

  const isLoading =
    externalLoading !== undefined ? externalLoading : internalLoading;

  const isWorkshopPricing = false;

  const sortedProducts = useMemo<ProductCardItem[]>(() => {
    const list = Array.isArray(activeProducts) ? activeProducts : [];
    if (list.length === 0) return [];

    const getEffectivePrice = (p: ProductCardItem) =>
      isWorkshopPricing && typeof p.b2bPrice === 'number' && p.b2bPrice > 0
        ? p.b2bPrice
        : Number(p.price ?? 0);

    if (sortBy === 'price_asc') {
      return [...list].sort(
        (a, b) => getEffectivePrice(a) - getEffectivePrice(b)
      );
    }
    if (sortBy === 'price_desc') {
      return [...list].sort(
        (a, b) => getEffectivePrice(b) - getEffectivePrice(a)
      );
    }
    if (sortBy === 'newest') {
      return [...list].reverse();
    }
    return list;
  }, [activeProducts, sortBy, isWorkshopPricing]);

  const handleScroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -300 : 300,
      behavior: 'smooth',
    });
  };

  const isGrid = layout === 'grid';

  return (
    <section className={`${sectionBgClass} py-10 sm:py-14 font-sans`} dir="rtl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* ترويسة القسم الديناميكية */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex items-start sm:items-center gap-3">
            <div className={`p-2.5 rounded-2xl shrink-0 ${iconContainerClass}`}>
              {icon ?? <Sparkles size={20} />}
            </div>

            <div>
              {eyebrow && (
                <span className="inline-block text-[11px] font-black text-[#DC2626] mb-0.5">
                  {eyebrow}
                </span>
              )}
              <h2 className="text-[20px] sm:text-[25px] font-black text-[#18181B] leading-tight">
                {title}
              </h2>
              {subtitle && (
                <p className="text-[12px] sm:text-[13px] font-semibold text-zinc-500 mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5">
            {headerExtra}

            {showSort && sortedProducts.length > 1 && (
              <div className="relative bg-white border border-slate-200 rounded-xl px-3.5 py-2 flex items-center shadow-2xs">
                <span className="text-slate-400 text-[11.5px] font-bold ml-1.5">
                  ترتيب حسب:
                </span>
                <select
                  aria-label={`ترتيب ${title}`}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as ProductSortOption)}
                  className="appearance-none bg-transparent font-extrabold text-slate-800 text-[12px] pl-5 focus:outline-none cursor-pointer"
                >
                  <option value="default">الافتراضي</option>
                  <option value="newest">الأحدث</option>
                  <option value="price_asc">الأقل سعراً</option>
                  <option value="price_desc">الأعلى سعراً</option>
                </select>
                <ChevronDown
                  size={14}
                  className="text-slate-400 pointer-events-none absolute left-3"
                />
              </div>
            )}

            {!isGrid && sortedProducts.length > 3 && (
              <div className="hidden md:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleScroll('right')}
                  aria-label="السابق"
                  className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => handleScroll('left')}
                  aria-label="التالي"
                  className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft size={17} />
                </button>
              </div>
            )}

            {viewAllHref && (
              <Link
                href={viewAllHref}
                className="group inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-white border border-zinc-200 hover:border-[#DC2626]/50 text-[#18181B] hover:text-[#DC2626] text-xs font-black transition-all shadow-2xs"
              >
                <span>{viewAllLabel}</span>
                <ArrowLeft
                  size={14}
                  className="transition-transform group-hover:-translate-x-1"
                />
              </Link>
            )}
          </div>
        </div>

        {/* جسم القسم: تحميل / فارغ / بطاقات */}
        {isLoading ? (
          <div
            className={
              isGrid
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'
                : 'flex gap-3.5 sm:gap-5 overflow-hidden pb-4'
            }
          >
            {Array.from({ length: isGrid ? 4 : 5 }).map((_, idx) => (
              <div
                key={idx}
                className={`${
                  isGrid ? 'w-full' : 'w-[225px] sm:w-[245px] shrink-0'
                } h-[345px] rounded-2xl bg-white border border-slate-200/80 p-4 animate-pulse flex flex-col gap-3`}
              >
                <div className="w-full h-[140px] bg-slate-100 rounded-xl" />
                <div className="h-3 w-20 bg-slate-100 rounded" />
                <div className="h-4 w-full bg-slate-100 rounded" />
                <div className="h-6 w-28 bg-slate-100 rounded mt-auto" />
                <div className="h-10 w-full bg-slate-100 rounded-xl" />
              </div>
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-slate-500 text-sm font-bold">
            {emptyMessage}
          </div>
        ) : (
          <div
            ref={isGrid ? undefined : scrollRef}
            className={
              isGrid
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'
                : 'flex overflow-x-auto gap-3.5 sm:gap-5 pb-4 pt-1 scroll-smooth snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]'
            }
          >
            {sortedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWorkshopPricing={isWorkshopPricing}
                productBasePath={productBasePath}
                addToCartLabel={addToCartLabel}
                isGrid={isGrid}
                onAddToCart={onAddToCart}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}