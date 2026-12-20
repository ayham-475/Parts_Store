// src/app/(seller)/inventory/page.tsx
'use client';

import React, { useState, useMemo, useEffect, useContext } from 'react';
import {
  Printer,
  X,
  FileCheck2,
  ArrowRightLeft,
  Eye,
  EyeOff,
  Percent,
  Loader2,
} from 'lucide-react';
import {
  InventoryItem,
  InventorySummaryStats,
  InventoryTabType,
  StockStatus,
  UserRole,
} from '../../../features/inventory/types';
import { InventorySubHeader } from '../../../features/inventory/components/InventorySubHeader';
import { InventoryStatsGrid } from '../../../features/inventory/components/InventoryStatCard';
import { InventoryFilterBar } from '../../../features/inventory/components/InventoryFilterBar';
import { InventoryTable } from '../../../features/inventory/components/InventoryTable';
import { MovementsTab } from '../../../features/inventory/components/MovementsTab';
import { LowStockAlertsList } from '../../../features/inventory/components/LowStockAlertCard';
import {
  WarehouseLocationsModal,
  StoreLocationItem,
} from '../../../features/inventory/components/WarehouseLocationsModal';
import { useToast}from '../../../Hooks/UseContext/useToast';
import {
  addProductService,
  InventoryAggregateResponse,
} from '../../../features/inventory/services/invontory.services';
import { StoreDataContext } from '../../../Hooks/UseContext/useMerchantStore';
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

const INITIAL_LOCATIONS: StoreLocationItem[] = [
  { id: 'LOC-1', warehouseName: 'المستودع الرئيسي', zoneOrAisle: 'الممر B', shelfCode: 'B-ING-70', isActive: true, itemsCount: 420 },
  { id: 'LOC-2', warehouseName: 'المستودع الرئيسي', zoneOrAisle: 'الممر B', shelfCode: 'B-ING-30', isActive: true, itemsCount: 310 },
  { id: 'LOC-3', warehouseName: 'مستودع الفرع', zoneOrAisle: 'الممر A', shelfCode: 'A-BLT-10', isActive: true, itemsCount: 280 },
];

// تحويل الكائن المجمّع القادم من الـ API/JSON إلى صف جاهز للعرض في الجدول
// تحويل مرن يدعم الكائن المجمّع (Aggregate DTO) والكائن المسطّح (Flat) بأمان تام
function mapAggregateToItem(raw: InventoryAggregateResponse | Record<string, unknown>): EnrichedInventoryItem {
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

export default function SellerInventoryPage() {
  const { toast } = useToast();
  const {store}=useContext(StoreDataContext)
  const [activeTab, setActiveTab] = useState<InventoryTabType>('all');
  const [userRole, setUserRole] = useState<UserRole>('owner');
  const [items, setItems] = useState<EnrichedInventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [locations, setLocations] = useState<StoreLocationItem[]>(INITIAL_LOCATIONS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkTargetWarehouse, setBulkTargetWarehouse] = useState('مستودع الفرع');
  const [showPOModal, setShowPOModal] = useState(false);
  const [showLocationsModal, setShowLocationsModal] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('الكل');
  const [categoryFilter, setCategoryFilter] = useState('الكل');
  const [statusFilter, setStatusFilter] = useState('الكل');

  // جلب بيانات المخزون من الخدمة عند تحميل الصفحة
  useEffect(() => {
    let isMounted = true;

    async function loadInventories() {
      try {
        setIsLoading(true);
       const response = await addProductService.GetInvontries(store.id);
       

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
        if (isMounted) {
          
          setItems(list.map(mapAggregateToItem));

        }
      } catch (error) {
        console.error('خطأ في جلب بيانات المخزون:', error);
        if (isMounted) {
          toast.error('تعذر تحميل قائمة المخزون من الخادم', 'خطأ في الاتصال');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadInventories();
    return () => {
      isMounted = false;
    };
  }, [store?.id]);//toast

  // حساب الإحصائيات لحظياً من القائمة المحمّلة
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

  const uniqueWarehouses = useMemo(
    () => Array.from(new Set(locations.map((l) => l.warehouseName))),
    [locations]
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        q === '' ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.oemNumber.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        (item.manufacturer || '').toLowerCase().includes(q);

      const matchesWarehouse = warehouseFilter === 'الكل' || item.warehouse === warehouseFilter;
      const matchesCategory = categoryFilter === 'الكل' || item.category === categoryFilter;
      const matchesStatus =
        statusFilter === 'الكل'
          ? true
          : statusFilter === 'أصناف راكدة (⏳)'
          ? item.velocity === 'slow'
          : statusFilter === 'مخفي من المتجر'
          ? item.isActive === false
          : item.status === statusFilter;

      return matchesSearch && matchesWarehouse && matchesCategory && matchesStatus;
    });
  }, [items, searchQuery, warehouseFilter, categoryFilter, statusFilter]);

  const lowStockItems = useMemo(
    () => items.filter((item) => item.availableQty <= item.minQty),
    [items]
  );

  const handleQuickRestock = (id: string, addedQty: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const newQty = item.availableQty + addedQty;
        const newStatus: StockStatus =
          newQty === 0 ? 'نافد تماماً' : newQty <= item.minQty ? 'منخفض' : 'متوفر (جيد)';
        return { ...item, availableQty: newQty, status: newStatus };
      })
    );
    toast.success(`تمت إضافة ${addedQty} قطعة إلى الرصيد المتاح`, 'تم تحديث المخزون');
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    setSelectedIds(
      selectedIds.length === filteredItems.length ? [] : filteredItems.map((i) => i.id)
    );
  };

  const handleBulkTransfer = () => {
    const count = selectedIds.length;
    setItems((prev) =>
      prev.map((item) =>
        selectedIds.includes(item.id) ? { ...item, warehouse: bulkTargetWarehouse } : item
      )
    );
    setSelectedIds([]);
    toast.success(`تم نقل ${count} أصناف إلى ${bulkTargetWarehouse}`, 'تم النقل المخزني');
  };

  const handleBulkToggleVisibility = (active: boolean) => {
    const count = selectedIds.length;
    setItems((prev) =>
      prev.map((item) => (selectedIds.includes(item.id) ? { ...item, isActive: active } : item))
    );
    setSelectedIds([]);
    toast.info(
      active ? `تم إظهار ${count} أصناف في واجهة المتجر` : `تم إخفاء ${count} أصناف مؤقتاً`
    );
  };

  const handleBulkDiscount = () => {
    const count = selectedIds.length;
    setItems((prev) =>
      prev.map((item) =>
        selectedIds.includes(item.id)
          ? { ...item, unitPrice: Math.round(item.unitPrice * 0.95) }
          : item
      )
    );
    setSelectedIds([]);
    toast.success(`تم تطبيق خصم 5% على ${count} أصناف لتنشيط المبيعات`, 'تم تعديل الأسعار');
  };

  const handleToggleItemVisibility = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isActive: !(item.isActive ?? true) } : item
      )
    );
  };

  const resetFilters = () => {
    setSearchQuery('');
    setWarehouseFilter('الكل');
    setCategoryFilter('الكل');
    setStatusFilter('الكل');
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-24 lg:pb-8" dir="rtl">
      <InventorySubHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        alertsCount={lowStockItems.length}
        userRole={userRole}
        onRoleChange={setUserRole}
        onExportPO={() => setShowPOModal(true)}
        onQuickAdjustment={() => setActiveTab('movements')}
        onOpenLocations={() => setShowLocationsModal(true)}
      />

      {activeTab === 'all' && (
        <div className="space-y-3.5 sm:space-y-4 animate-in fade-in duration-200">
          <InventoryStatsGrid
            stats={stats}
            activeStatus={statusFilter}
            onSelectStatus={setStatusFilter}
          />

          <InventoryFilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            warehouseFilter={warehouseFilter}
            onWarehouseChange={setWarehouseFilter}
            warehouseOptions={uniqueWarehouses}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            onReset={resetFilters}
          />

          {/* شريط الإجراءات الجماعية عند تحديد أصناف */}
          {selectedIds.length > 0 && (
            <div className="bg-[#0A1128] text-white rounded-2xl p-3 sm:px-4 flex flex-wrap items-center justify-between gap-2.5 shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#FDE047] text-[#0A1128] text-xs font-black">
                  {selectedIds.length} محدد
                </span>
                <span className="text-xs font-bold text-slate-300">إجراءات جماعية:</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 bg-white/10 rounded-xl p-1">
                  <select
                    aria-label="المستودع المستهدف"
                    value={bulkTargetWarehouse}
                    onChange={(e) => setBulkTargetWarehouse(e.target.value)}
                    className="bg-transparent text-white text-xs font-bold px-2 outline-none cursor-pointer"
                  >
                    {uniqueWarehouses.map((w) => (
                      <option key={w} value={w} className="text-slate-900">
                        {w}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleBulkTransfer}
                    className="px-2.5 py-1 rounded-lg bg-[#0057FF] hover:bg-blue-600 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowRightLeft className="w-3 h-3" />
                    <span>نقل</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    toast.info(`جاري تجهيز ملصقات الباركود لـ ${selectedIds.length} أصناف`);
                    setSelectedIds([]);
                  }}
                  className="h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-300 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3 h-3" />
                  <span>ملصقات</span>
                </button>

                {userRole === 'owner' && (
                  <button
                    type="button"
                    onClick={handleBulkDiscount}
                    className="h-8 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-300 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Percent className="w-3 h-3" />
                    <span>تخفيض 5%</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleBulkToggleVisibility(true)}
                  className="h-8 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3 h-3" />
                  <span>إظهار</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleBulkToggleVisibility(false)}
                  className="h-8 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                >
                  <EyeOff className="w-3 h-3" />
                  <span>إخفاء</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  aria-label="إلغاء التحديد"
                  className="w-8 h-8 rounded-xl bg-white/10 hover:bg-red-500/30 text-slate-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-12 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-7 h-7 animate-spin text-[#0057FF]" />
              <p className="text-xs font-black">جاري تحميل بيانات المخزون...</p>
            </div>
          ) : (
            <InventoryTable
              items={filteredItems}
              totalCount={stats.totalItems}
              userRole={userRole}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onToggleSelectAll={toggleSelectAll}
              onToggleVisibility={handleToggleItemVisibility}
            />
          )}
        </div>
      )}

      {activeTab === 'movements' && <MovementsTab />}

      {activeTab === 'alerts' && (
        <LowStockAlertsList items={lowStockItems} onRestock={handleQuickRestock} />
      )}

      {/* نافذة إدارة المستودعات والرفوف */}
      <WarehouseLocationsModal
        isOpen={showLocationsModal}
        onClose={() => setShowLocationsModal(false)}
        locations={locations}
        onAddLocation={(newLoc) => {
          setLocations((prev) => [
            ...prev,
            { ...newLoc, id: `LOC-${Date.now()}`, itemsCount: 0 },
          ]);
          toast.success(`تمت إضافة موقع التخزين (${newLoc.shelfCode}) بنجاح`);
        }}
        onToggleLocationActive={(id) =>
          setLocations((prev) =>
            prev.map((loc) =>
              loc.id === id ? { ...loc, isActive: !loc.isActive } : loc
            )
          )
        }
      />

      {/* نافذة معاينة وتصدير أمر الشراء الآلي */}
      {showPOModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowPOModal(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <FileCheck2 className="w-6 h-6 text-[#0057FF] shrink-0" />
                <div>
                  <h3 className="text-[15px] sm:text-[16px] font-black text-[#0F172A]">
                    أمر شراء قياسي للموردين (PO #PO-2026-89)
                  </h3>
                  <p className="text-[11px] font-bold text-slate-500">
                    تم تجميع كافة الأصناف التي وصلت للحد الأدنى تلقائياً
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPOModal(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-x-auto mb-5">
              <table className="w-full text-right text-[12px] min-w-[460px]">
                <thead className="bg-slate-50 border-b border-slate-200 font-extrabold text-slate-600">
                  <tr>
                    <th className="py-2.5 px-4">الصنف</th>
                    <th className="py-2.5 px-3 text-center">رقم الوكالة</th>
                    <th className="py-2.5 px-3 text-center">الرصيد</th>
                    <th className="py-2.5 px-4 text-center">الكمية المطلوبة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-bold">
                  {lowStockItems.map((item) => {
                    const orderQty = Math.max(item.minQty * 2 - item.availableQty, item.minQty);
                    return (
                      <tr key={item.id}>
                        <td className="py-2.5 px-4 font-black text-[#0F172A]">{item.name}</td>
                        <td className="py-2.5 px-3 text-center text-slate-600" dir="ltr">
                          {item.oemNumber}
                        </td>
                        <td className="py-2.5 px-3 text-center text-red-600">{item.availableQty}</td>
                        <td className="py-2.5 px-4 text-center font-black text-[#0057FF]">
                          {orderQty} قطعة
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowPOModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-black text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                إغلاق
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  setShowPOModal(false);
                }}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#0057FF] hover:bg-blue-700 text-white text-xs font-black shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة / حفظ PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}