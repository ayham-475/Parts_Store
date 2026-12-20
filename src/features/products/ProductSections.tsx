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
  Armchair,
  ArrowLeft,
  ShieldCheck,
  Ruler,
  Store,
  Star,
  Wrench,
} from 'lucide-react';
import { useAuthSession } from '../../Hooks/UseContext/useAuthSession';
import { addProductService } from '../inventory/services/invontory.services';

export type ProductSortOption =
  | 'default'
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'rating';

export interface ProductCardItem {
  id: string;
  storeId: string;
  brand: string;
  productName: string;
  mpn: string;
  categoryName?: string;
  categoryId?: number;
  style?: string;
  material?: string;
  dimensionsText?: string;
  colors?: Array<{ name: string; hex: string }>;
  assemblyIncluded?: boolean;
  rating?: number;
  reviewsCount?: number;
  price: number;
  b2bPrice?: number;
  oldPrice?: number;
  imageUrl?: string;
  inStock: boolean;
  availableQty?: number;
  badgeText?: string;
  badgeTone?: 'emerald' | 'blue' | 'amber' | 'rose';
  qualityLabel?: string;
  storeName?: string;
  prepTimeText?: string;
  warrantyDays?: number;
  isFavorite?: boolean;
}

export interface ProductSectionsProps {
  products?: ProductCardItem[];
  filterProducts?: (item: ProductCardItem) => boolean;
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  iconContainerClass?: string;
  sectionBgClass?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  productBasePath?: string;
  layout?: 'carousel' | 'grid';
  showSort?: boolean;
  pricingMode?: 'auto' | 'b2c' | 'b2b';
  addToCartLabel?: string;
  isLoading?: boolean;
  emptyMessage?: string;
  headerExtra?: React.ReactNode;
  onAddToCart?: (product: ProductCardItem) => void;
  onToggleFavorite?: (product: ProductCardItem, nextFavorite: boolean) => void;
}

const QUALITY_MAP: Record<string, string> = {
  OES_Genuine: 'فاخر درجة أولى',
  OEM: 'تصميم معتمد',
  Premium_Aftermarket: 'جودة ممتازة',
  Standard_Aftermarket: 'اقتصادي عملي',
};

export function mapInventoryToProductCards(
  items: Array<Record<string, any>>,
  storesMap?: Record<string, string>,
  favoriteIds?: Set<string>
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

    const dims = catalog.dimensions_cm ?? raw.dimensionsCm;
    const dimensionsText =
      raw.dimensionsText ||
      (dims && dims.width && dims.depth && dims.height
        ? `${dims.width}×${dims.depth}×${dims.height} سم`
        : undefined);

    const storeId = String(raw.storeId ?? inv.store_id ?? '6c33');
    const warrantyDays = Number(inv.warranty_days ?? raw.warrantyDays ?? 0);
    const warrantyYears =
      warrantyDays >= 365 ? Math.round(warrantyDays / 365) : 0;

    return {
      id: String(raw.id ?? ''),
      storeId,
      storeName:
        raw.storeName ||
        (storesMap && storesMap[storeId]) ||
        'معرض رُوَاق المعتمد',
      brand:
        inv.manufacturer_name ??
        raw.manufacturer ??
        catalog.style ??
        raw.style ??
        'RIWAQ',
      productName: catalog.name_ar ?? raw.name ?? 'قطعة أثاث فاخرة',
      mpn: oem && oem !== '—' ? oem : String(inv.merchant_sku ?? raw.sku ?? '—'),
      categoryName: catalog.category_name ?? raw.category,
      categoryId: Number(catalog.category_id ?? raw.categoryId ?? 0) || undefined,
      style: catalog.style ?? raw.style,
      material: catalog.material ?? raw.material,
      dimensionsText,
      colors: Array.isArray(catalog.colors)
        ? catalog.colors
        : Array.isArray(raw.colors)
        ? raw.colors
        : [],
      assemblyIncluded: Boolean(
        catalog.assembly_included ?? raw.assemblyIncluded ?? true
      ),
      rating: Number(catalog.rating ?? raw.rating ?? 4.8),
      reviewsCount: Number(catalog.reviews_count ?? raw.reviewsCount ?? 24),
      price: Number(inv.selling_price_yer ?? raw.unitPrice ?? 0),
      oldPrice:
        inv.old_price_yer != null
          ? Number(inv.old_price_yer)
          : raw.oldPrice,
      b2bPrice:
        inv.b2b_price_yer !== null && inv.b2b_price_yer !== undefined
          ? Number(inv.b2b_price_yer)
          : raw.b2bPrice,
      imageUrl: firstImage,
      inStock: qty > 0,
      availableQty: qty,
      badgeText:
        warrantyYears >= 3
          ? `ضمان ${warrantyYears} سنوات`
          : Boolean(catalog.assembly_included ?? raw.assemblyIncluded ?? true)
          ? 'شامل التركيب'
          : undefined,
      badgeTone: 'emerald',
      qualityLabel: qualityCode
        ? QUALITY_MAP[qualityCode] || String(qualityCode)
        : undefined,
      warrantyDays: warrantyDays || undefined,
      isFavorite: favoriteIds ? favoriteIds.has(String(raw.id)) : false,
    };
  });
}

const BADGE_TONES = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-sky-50 text-sky-700 border-sky-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
};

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

  useEffect(() => {
    setIsFavorite(Boolean(product.isFavorite));
  }, [product.isFavorite]);

  const hasB2BDiscount =
    isWorkshopPricing &&
    product.b2bPrice !== undefined &&
    product.b2bPrice > 0 &&
    product.b2bPrice < product.price;

  const displayPrice = hasB2BDiscount ? product.b2bPrice! : product.price;
  const crossedOutPrice = hasB2BDiscount ? product.price : product.oldPrice;
  const b2bSaving = hasB2BDiscount ? product.price - product.b2bPrice! : 0;
  const discountPct =
    crossedOutPrice && crossedOutPrice > displayPrice
      ? Math.round(((crossedOutPrice - displayPrice) / crossedOutPrice) * 100)
      : 0;

  const detailsUrl = `${productBasePath.replace(/\/+$/, '')}/${product.id}`;

  const handleFavoriteClick = () => {
    const next = !isFavorite;
    setIsFavorite(next);
    onToggleFavorite?.(product, next);
  };

  return (
    <div
      dir="rtl"
      className={`relative flex flex-col bg-white rounded-2xl border border-stone-200/90 hover:border-[#C8922D] hover:shadow-[0_14px_34px_rgba(13,27,42,0.08)] transition-all duration-300 overflow-hidden text-right ${
        isGrid
          ? 'w-full'
          : 'w-[245px] sm:w-[265px] md:w-[278px] shrink-0 snap-start'
      }`}
    >
      {/* زر المفضلة */}
      <button
        type="button"
        onClick={handleFavoriteClick}
        aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
        className={`absolute top-3 left-3 w-8 h-8 rounded-full border flex items-center justify-center transition-all z-10 shadow-xs cursor-pointer active:scale-90 ${
          isFavorite
            ? 'bg-rose-50 border-rose-200 text-rose-500'
            : 'bg-white/95 border-stone-200 text-slate-400 hover:text-rose-500 hover:border-rose-200'
        }`}
      >
        <Heart size={15} className={isFavorite ? 'fill-rose-500' : ''} />
      </button>

      {/* الشارة العلوية اليمنى */}
      <div className="absolute top-3 right-3 z-10 flex flex-col items-start gap-1">
        {!product.inStock ? (
          <span className="bg-slate-800/90 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-md">
            نفدت الكمية
          </span>
        ) : b2bSaving > 0 ? (
          <span className="bg-[#0D1B2A] text-[#E5B85C] text-[10px] font-black px-2.5 py-0.5 rounded-md shadow-xs">
            خصم مشاريع {b2bSaving.toLocaleString()} ر.ي
          </span>
        ) : discountPct > 0 ? (
          <span className="bg-rose-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-md shadow-xs">
            خصم {discountPct}%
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
        className="relative w-full h-[175px] sm:h-[190px] flex items-center justify-center bg-[#F6F2EB] group overflow-hidden"
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.productName}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <Armchair
            size={48}
            strokeWidth={1.5}
            className="text-stone-300 group-hover:scale-105 transition-transform duration-300"
          />
        )}
      </Link>

      {/* تفاصيل قطعة الأثاث */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-grow border-t border-stone-100">
        {/* الطراز + الجودة */}
        <div className="flex items-center justify-between gap-1.5 mb-1.5">
          <span className="text-[#9A6F26] font-extrabold text-[10.5px] truncate">
            {product.categoryName || product.brand}
          </span>
          {product.rating && (
            <span className="inline-flex items-center gap-0.5 text-[10.5px] font-black text-slate-700 shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {product.rating}
            </span>
          )}
        </div>

        {/* اسم القطعة */}
        <Link href={detailsUrl}>
          <h3 className="text-slate-900 hover:text-[#9A6F26] font-black text-[13px] sm:text-[14px] leading-snug mb-2 line-clamp-2 min-h-[38px] transition-colors">
            {product.productName}
          </h3>
        </Link>

        {/* الأبعاد والألوان المتوفرة */}
        <div className="flex items-center justify-between gap-2 mb-2.5 min-h-[22px]">
          {product.dimensionsText ? (
            <span className="inline-flex items-center gap-1 bg-stone-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md truncate">
              <Ruler className="w-3 h-3 text-[#C8922D] shrink-0" />
              <span dir="ltr">{product.dimensionsText}</span>
            </span>
          ) : (
            <span className="text-[10.5px] font-mono text-slate-400">
              {product.mpn}
            </span>
          )}

          {product.colors && product.colors.length > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              {product.colors.slice(0, 3).map((c, idx) => (
                <span
                  key={idx}
                  title={c.name}
                  className="w-3.5 h-3.5 rounded-full border border-stone-300 shadow-2xs"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>

        {/* المعرض والتركيب والضمان */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] font-bold text-slate-500 mb-3">
          {product.storeName && (
            <span className="inline-flex items-center gap-1 truncate max-w-full">
              <Store size={11} className="text-[#C8922D] shrink-0" />
              <span className="truncate">{product.storeName}</span>
            </span>
          )}
          {product.assemblyIncluded && (
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <Wrench size={10} className="shrink-0" />
              <span>تركيب مجاني</span>
            </span>
          )}
          {product.warrantyDays ? (
            <span className="inline-flex items-center gap-0.5 text-slate-600">
              <ShieldCheck size={11} className="text-emerald-600 shrink-0" />
              <span>
                ضمان{' '}
                {product.warrantyDays >= 365
                  ? `${Math.round(product.warrantyDays / 365)} سنوات`
                  : `${product.warrantyDays} يوم`}
              </span>
            </span>
          ) : null}
        </div>

        <div className="h-px w-full bg-stone-100 mb-3 mt-auto" />

        {/* الأسعار */}
        <div className="mb-3.5 flex flex-col items-start">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span
              dir="ltr"
              className="text-slate-900 font-black text-[19px] sm:text-[21px] tracking-tight leading-none"
            >
              {displayPrice.toLocaleString()}
            </span>
            <span className="text-slate-700 font-bold text-xs">ر.ي</span>
            {hasB2BDiscount && (
              <span className="px-1.5 py-0.5 rounded bg-amber-50 text-[#9A6F26] text-[9.5px] font-black">
                سعر المشاريع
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

        {/* الأزرار */}
        <div className="flex items-center gap-2">
          {product.inStock ? (
            <button
              type="button"
              onClick={() => onAddToCart?.(product)}
              className={`flex-1 h-[40px] rounded-xl flex items-center justify-center gap-1.5 px-3 transition-all active:scale-[0.98] cursor-pointer shadow-xs ${
                isWorkshopPricing
                  ? 'bg-[#0D1B2A] hover:bg-[#19334F] text-[#E5B85C]'
                  : 'bg-[#0F766E] hover:bg-[#0D5D56] text-white'
              }`}
            >
              <ShoppingCart size={15} />
              <span className="text-[12px] font-extrabold truncate">
                {addToCartLabel ??
                  (isWorkshopPricing ? 'أضف لطلب المشروع' : 'أضف للسلة')}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="flex-1 h-[40px] bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center gap-1.5 px-3 cursor-not-allowed"
            >
              <ShoppingCart size={15} />
              <span className="text-[12px] font-bold">غير متوفر</span>
            </button>
          )}

          <Link
            href={detailsUrl}
            aria-label={`معاينة ${product.productName}`}
            className="w-[40px] h-[40px] rounded-xl border border-stone-200 bg-white flex items-center justify-center text-slate-500 hover:text-[#9A6F26] hover:border-[#C8922D] hover:bg-amber-50/40 transition-colors shrink-0"
          >
            <Eye size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default function ProductSections({
  products: externalProducts,
  filterProducts,
  title = 'تشكيلة المفروشات المميزة',
  subtitle = 'أرقى تصاميم غرف النوم والكنب والمجالس من المعارض المعتمدة',
  eyebrow,
  icon,
  iconContainerClass = 'bg-amber-100/80 text-[#9A6F26]',
  sectionBgClass = 'bg-[#FAF8F5]',
  viewAllHref,
  viewAllLabel = 'عرض الكل',
  productBasePath = '/products',
  layout = 'carousel',
  showSort = true,
  pricingMode = 'auto',
  addToCartLabel,
  isLoading: externalLoading,
  emptyMessage = 'لا توجد قطع أثاث معروضة في هذا القسم حالياً.',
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

  const isWorkshopPricing =
    pricingMode === 'b2b' ||
    (pricingMode === 'auto' &&
      Boolean(role === 'workshop' && permissions?.canSeeB2BPrices));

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
    if (sortBy === 'rating') {
      return [...list].sort(
        (a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0)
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
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex items-start sm:items-center gap-3">
            <div className={`p-2.5 rounded-2xl shrink-0 ${iconContainerClass}`}>
              {icon ?? <Sparkles size={20} />}
            </div>

            <div>
              {eyebrow && (
                <span className="inline-block text-[11px] font-black text-[#9A6F26] mb-0.5">
                  {eyebrow}
                </span>
              )}
              <h2 className="text-[20px] sm:text-[25px] font-black text-slate-900 leading-tight">
                {title}
              </h2>
              {subtitle && (
                <p className="text-[12px] sm:text-[13px] font-semibold text-slate-500 mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5">
            {headerExtra}

            {showSort && sortedProducts.length > 1 && (
              <div className="relative bg-white border border-stone-200 rounded-xl px-3.5 py-2 flex items-center shadow-2xs">
                <span className="text-slate-400 text-[11.5px] font-bold ml-1.5">
                  ترتيب حسب:
                </span>
                <select
                  aria-label={`ترتيب ${title}`}
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as ProductSortOption)
                  }
                  className="appearance-none bg-transparent font-extrabold text-slate-800 text-[12px] pl-5 focus:outline-none cursor-pointer"
                >
                  <option value="default">الافتراضي</option>
                  <option value="rating">الأعلى تقييماً</option>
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
                  className="w-9 h-9 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => handleScroll('left')}
                  aria-label="التالي"
                  className="w-9 h-9 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft size={17} />
                </button>
              </div>
            )}

            {viewAllHref && (
              <Link
                href={viewAllHref}
                className="group inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-white border border-stone-200 hover:border-[#C8922D] text-slate-700 hover:text-[#9A6F26] text-xs font-black transition-all shadow-2xs"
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
                  isGrid ? 'w-full' : 'w-[245px] sm:w-[265px] shrink-0'
                } h-[375px] rounded-2xl bg-white border border-stone-200/80 p-4 animate-pulse flex flex-col gap-3`}
              >
                <div className="w-full h-[175px] bg-stone-100 rounded-xl" />
                <div className="h-3 w-20 bg-stone-100 rounded" />
                <div className="h-4 w-full bg-stone-100 rounded" />
                <div className="h-6 w-28 bg-stone-100 rounded mt-auto" />
                <div className="h-10 w-full bg-stone-100 rounded-xl" />
              </div>
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200/80 p-10 text-center text-slate-500 text-sm font-bold">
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
