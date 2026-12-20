'use client';

import { useState, useEffect, useMemo, useCallback, useContext } from 'react';
import { usePathname } from 'next/navigation';
import {
  InventoryItem,
  InventorySummaryStats,
  StockStatus,
} from '../types';
import {
  addProductService,
  InventoryAggregateResponse,
} from '../services/invontory.services';
import { StoreDataContext } from '../../../Hooks/UseContext/useMerchantStore';
import { useToast } from '../../../Hooks/UseContext/useToast';

export interface FurnitureColorOption {
  name: string;
  hex: string;
}

export interface EnrichedInventoryItem extends InventoryItem {
  storeId: string;
  storeName?: string;
  manufacturer?: string;
  partCondition?: 'new' | 'used_salvage' | 'remanufactured';
  qualityGrade?:
    | 'OES_Genuine'
    | 'OEM'
    | 'Premium_Aftermarket'
    | 'Standard_Aftermarket';
  warrantyDays?: number;
  b2bPrice?: number;
  oldPrice?: number;
  isActive?: boolean;
  lastSoldAt?: string;
  images?: string[];
  categoryId?: number;
  roomType?: string;
  style?: string;
  material?: string;
  dimensionsText?: string;
  dimensionsCm?: { width: number; depth: number; height: number };
  colors?: FurnitureColorOption[];
  assemblyIncluded?: boolean;
  rating?: number;
  reviewsCount?: number;
  isFeatured?: boolean;
  countryOfManufacture?: string;
  sellerNotes?: string;
}

export interface UseInventoryOptions {
  storeId?: string | number;
  publicMode?: boolean;
}

export function mapAggregateToItem(
  raw: InventoryAggregateResponse | Record<string, unknown>
): EnrichedInventoryItem {
  const record = raw as Record<string, any>;
  const catalog = record?.catalog ?? {};
  const location = record?.location ?? {};
  const inv = record?.inventory ?? record ?? {};
  const images = Array.isArray(record?.images) ? record.images : [];

  const qty = Number(inv.available_qty ?? 0);
  const minQty = Number(inv.low_stock_alert ?? 5);
  const reservedQty = Number(inv.reserved_qty ?? 0);

  const status: StockStatus =
    qty === 0 ? 'نافد تماماً' : qty <= minQty ? 'منخفض' : 'متوفر (جيد)';

  const lastSoldAt = inv.last_sold_at ?? undefined;
  const daysSinceLastSale = lastSoldAt
    ? (Date.now() - new Date(lastSoldAt).getTime()) / (1000 * 60 * 60 * 24)
    : 0;

  const velocity: InventoryItem['velocity'] =
    lastSoldAt && daysSinceLastSale > 60
      ? 'slow'
      : qty <= minQty || reservedQty > 0
      ? 'fast'
      : 'normal';

  const dims = catalog.dimensions_cm;
  const dimensionsText =
    dims && dims.width && dims.depth && dims.height
      ? `${dims.width} × ${dims.depth} × ${dims.height} سم`
      : undefined;

  return {
    id: String(record?.id ?? inv.id ?? ''),
    storeId: String(inv.store_id ?? record?.store_id ?? '6c33'),
    masterPartId: String(catalog.master_part_id ?? inv.master_part_id ?? ''),
    name:
      catalog.name_ar ??
      inv.name_ar ??
      `قطعة أثاث ${inv.displayed_part_number || record?.id || ''}`,
    sku: inv.merchant_sku ?? '—',
    oemNumber: inv.displayed_part_number ?? '—',
    manufacturer: inv.manufacturer_name ?? undefined,
    partCondition: inv.part_condition ?? 'new',
    qualityGrade: inv.quality_grade ?? 'OEM',
    warrantyDays: Number(inv.warranty_days ?? 0),
    categoryId: Number(catalog.category_id ?? 1),
    category: catalog.category_name ?? inv.category_name ?? 'أثاث عام',
    roomType: catalog.room_type ?? 'living',
    style: catalog.style ?? 'مودرن إيطالي',
    material: catalog.material ?? 'خشب زان أوروبي',
    dimensionsCm: dims,
    dimensionsText,
    colors: Array.isArray(catalog.colors) ? catalog.colors : [],
    assemblyIncluded: Boolean(catalog.assembly_included ?? true),
    rating: Number(catalog.rating ?? 4.8),
    reviewsCount: Number(catalog.reviews_count ?? 18),
    isFeatured: Boolean(catalog.is_featured ?? false),
    countryOfManufacture: inv.country_of_manufacture ?? 'تركيا',
    sellerNotes: inv.seller_notes ?? '',
    warehouse: location.warehouse_name ?? inv.warehouse_name ?? 'المستودع الرئيسي',
    zone: location.zone_or_aisle ?? inv.zone_or_aisle ?? 'عام',
    location: location.shelf_code ?? inv.shelf_code ?? '—',
    availableQty: qty,
    reservedQty,
    minQty,
    costPrice: Number(inv.cost_price_yer ?? 0),
    unitPrice: Number(inv.selling_price_yer ?? 0),
    oldPrice: inv.old_price_yer != null ? Number(inv.old_price_yer) : undefined,
    b2bPrice: inv.b2b_price_yer != null ? Number(inv.b2b_price_yer) : undefined,
    isActive: inv.is_active ?? true,
    lastSoldAt,
    images: images.map((img: any) =>
      typeof img === 'string' ? img : img.image_url
    ),
    status,
    velocity,
  };
}

export async function fetchMappedInventories(
  storeId?: string | number,
  onlyActive = false
): Promise<EnrichedInventoryItem[]> {
  const response = await addProductService.GetInvontries(storeId);

  const rawObj = response as unknown as {
    data?: InventoryAggregateResponse[];
    seller_inventory?: InventoryAggregateResponse[];
  };

  const list = Array.isArray(response)
    ? response
    : Array.isArray(rawObj?.data)
    ? rawObj.data
    : Array.isArray(rawObj?.seller_inventory)
    ? rawObj.seller_inventory
    : [];

  const mapped = list.map(mapAggregateToItem);
  return onlyActive ? mapped.filter((item) => item.isActive !== false) : mapped;
}

const SELLER_ROUTE_PREFIXES = [
  '/dashboard',
  '/inventory',
  '/orders',
  '/Pricing_Requests',
  '/sales',
  '/dues',
  '/finance',
  '/profile',
  '/notifications',
  '/settings',
  '/security',
];

export function useSellerInventory(options?: UseInventoryOptions) {
  const pathname = usePathname();
  const storeContext = useContext(StoreDataContext);
  const toastContext = useToast();
  const toast = toastContext?.toast;

  const [items, setItems] = useState<EnrichedInventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isSellerRoute = SELLER_ROUTE_PREFIXES.some((prefix) =>
    pathname?.startsWith(prefix)
  );

  const isSellerDashboardMode =
    isSellerRoute && !options?.publicMode && options?.storeId === undefined;

  const targetStoreId = isSellerDashboardMode
    ? storeContext?.store?.id
    : options?.storeId;

  const onlyActive = Boolean(options?.publicMode) || !isSellerRoute;

  const fetchInventories = useCallback(async () => {
    if (isSellerDashboardMode && !targetStoreId) return;

    try {
      setIsLoading(true);
      setError(null);

      const data = await fetchMappedInventories(targetStoreId, onlyActive);
      setItems(data);
    } catch (err) {
      console.error('خطأ في جلب بيانات المخزون:', err);
      setError('تعذر تحميل قائمة المنتجات من الخادم');
      toast?.error?.('تعذر تحميل قائمة المنتجات من الخادم', 'خطأ في الاتصال');
    } finally {
      setIsLoading(false);
    }
  }, [isSellerDashboardMode, targetStoreId, onlyActive, toast]);

  useEffect(() => {
    fetchInventories();
  }, [fetchInventories]);

  const stats: InventorySummaryStats = useMemo(() => {
    const outOfStockItems = items.filter((i) => i.availableQty === 0).length;
    const lowStockItems = items.filter(
      (i) => i.availableQty > 0 && i.availableQty <= i.minQty
    ).length;
    const optimalItems = items.filter((i) => i.availableQty > i.minQty).length;

    return {
      totalItems: items.length,
      optimalItems,
      lowStockItems,
      outOfStockItems,
    };
  }, [items]);

  const lowStockItems = useMemo(
    () => items.filter((item) => item.availableQty <= item.minQty),
    [items]
  );

  return {
    items,
    setItems,
    isLoading,
    error,
    stats,
    lowStockItems,
    refetch: fetchInventories,
  };
}
