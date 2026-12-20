// src/features/inventory/hooks/useSellerInventory.ts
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

export interface EnrichedInventoryItem extends InventoryItem {
  manufacturer?: string;
  partCondition?: 'new' | 'used_salvage' | 'remanufactured';
  qualityGrade?: 'OES_Genuine' | 'OEM' | 'Premium_Aftermarket' | 'Standard_Aftermarket';
  warrantyDays?: number;
  b2bPrice?: number;
  isActive?: boolean;
  lastSoldAt?: string;
  images?: string[];
}

export interface UseInventoryOptions {
  /** تمرير معرّف متجر محدد يدوياً (مثلاً عند زيارة صفحة متجر معين) */
  storeId?: string | number;
  /** إجبار الجلب كواجهة عامة حتى لو كان المستخدم مسجلاً دخول كتاجر */
  publicMode?: boolean;
}

// 1. دالة التحويل الموحدة
export function mapAggregateToItem(
  raw: InventoryAggregateResponse | Record<string, unknown>
): EnrichedInventoryItem {
  const record = raw as Record<string, any>;
  const catalog = record?.catalog ?? {};
  const location = record?.location ?? {};
  const inv = record?.inventory ?? record ?? {};
  const images = Array.isArray(record?.images) ? record.images : [];

  const qty = Number(inv.available_qty ?? 0);
  const minQty = Number(inv.low_stock_alert ?? 15);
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

  return {
    id: String(record?.id ?? inv.id ?? ''),
    masterPartId: String(catalog.master_part_id ?? inv.master_part_id ?? ''),
    name:
      catalog.name_ar ??
      inv.name_ar ??
      `قطعة رقم ${inv.displayed_part_number || record?.id || ''}`,
    sku: inv.merchant_sku ?? '—',
    oemNumber: inv.displayed_part_number ?? '—',
    manufacturer: inv.manufacturer_name ?? undefined,
    partCondition: inv.part_condition ?? 'new',
    qualityGrade: inv.quality_grade ?? 'OEM',
    warrantyDays: Number(inv.warranty_days ?? 0),
    category: catalog.category_name ?? inv.category_name ?? 'غير مصنف',
    warehouse: location.warehouse_name ?? inv.warehouse_name ?? 'المستودع الرئيسي',
    zone: location.zone_or_aisle ?? inv.zone_or_aisle ?? 'عام',
    location: location.shelf_code ?? inv.shelf_code ?? '—',
    availableQty: qty,
    reservedQty,
    minQty,
    costPrice: Number(inv.cost_price_yer ?? 0),
    unitPrice: Number(inv.selling_price_yer ?? 0),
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

// 2. دالة مساعدة مستقلة (تصلح للاستدعاء في أي مكان حتى داخل Server Components)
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

// 3. الـ Hook الموحد للوحة التاجر والصفحات العامة معاً
export function useSellerInventory(options?: UseInventoryOptions) {
  const pathname = usePathname();
  const storeContext = useContext(StoreDataContext);
  const toastContext = useToast();
  const toast = toastContext?.toast;

  const [items, setItems] = useState<EnrichedInventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isSellerRoute = pathname?.startsWith('/seller') ?? false;

  // هل المكون يعمل الآن كلوحة تحكم للتاجر أم كواجهة عرض عامة؟
  const isSellerDashboardMode =
    isSellerRoute && !options?.publicMode && options?.storeId === undefined;

  const targetStoreId = isSellerDashboardMode
    ? storeContext?.store?.id
    : options?.storeId;

  // في الواجهات العامة نُخفي الأصناف التي أوقفها التاجر، وفي لوحة التاجر نعرضها كلها
  const onlyActive = Boolean(options?.publicMode) || !isSellerRoute;

  const fetchInventories = useCallback(async () => {
    // في لوحة التاجر فقط: انتظر اكتمال قراءة store.id من localStorage
    if (isSellerDashboardMode && !targetStoreId) return;

    try {
      setIsLoading(true);
      setError(null);

      const data = await fetchMappedInventories(targetStoreId, onlyActive);
      setItems(data);
    } catch (err) {
      console.error('خطأ في جلب بيانات المخزون:', err);
      setError('تعذر تحميل قائمة المخزون من الخادم');
      toast?.error?.('تعذر تحميل قائمة المخزون من الخادم', 'خطأ في الاتصال');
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