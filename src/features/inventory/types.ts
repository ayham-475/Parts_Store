// src/features/inventory/types.ts

export type InventoryTabType = 'all' | 'movements' | 'alerts';
export type StockStatus = 'متوفر (جيد)' | 'منخفض' | 'نافد تماماً';
export type VelocityType = 'fast' | 'normal' | 'slow';
export type UserRole = 'owner' | 'staff';

export interface InventorySummaryStats {
  totalItems: number;
  optimalItems: number;
  lowStockItems: number;
  outOfStockItems: number;
}

export interface InventoryItem {
  id: string;
  masterPartId: string;     // ربط بالكتالوج الموحد master_part_id
  name: string;
  sku: string;              // merchant_sku الباركود الداخلي
  oemNumber: string;        // رقم الوكالة الأصلي
  category: string;
  warehouse: string;        // warehouse_name
  zone: string;             // zone_or_aisle الممر
  location: string;         // shelf_code رمز الرف (مثل B-ING-70)
  availableQty: number;     // available_qty الكمية الفعالة للبيع
  reservedQty: number;      // reserved_qty الكمية المحجوزة للطلبات الجارية
  minQty: number;           // low_stock_alert حد التنبيه الأدنى
  costPrice: number;        // cost_price_yer سعر التكلفة السري (للمالك فقط)
  unitPrice: number;        // selling_price_yer سعر البيع بالريال اليمني
  status: StockStatus;
  velocity: VelocityType;   // مؤشر سرعة دوران المخزون (نار / ساعة رملية)
}

export interface InventoryMovement {
  id: string;
  warehouse: string;
  type: 'إضافة (توريد)' | 'صرف (مبيعات)' | 'تسوية جرد' | 'مرتجع عميل';
  itemName: string;
  itemSku: string;
  qtyChange: number;        // qty_changed
  balanceAfter: number;     // balance_after الرصيد بعد الحركة
  reference: string;
  referenceType: 'order' | 'po' | 'adjustment'; // reference_type
  referenceId: string;      // reference_id للربط البرمجي بالفاتورة
  staffName: string;        // staff_user_id اسم الموظف المنفذ للمساءلة القانونية
  staffRole: string;
  notes?: string;           // notes سبب التسوية أو الملاحظات
  date: string;
  time: string;
}


export type PartCondition = 'new' | 'used_salvage' | 'remanufactured';
export type QualityGrade =
  | 'OES_Genuine'
  | 'OEM'
  | 'Premium_Aftermarket'
  | 'Standard_Aftermarket';

export interface ProductImageItem {
  id: string;
  url: string;
  label: string;
  isPrimary: boolean;
}

export interface CompatibleVehicleItem {
  id: string;
  model: string;
  years: string;
  engine: string;
}

export  interface AddProductFormData {
  categoryId?: number,
  manufacturerId?: number,
  store_id:string,
  locationId?: number | null,
  masterPartId: string | null,
  nameAr: string;
  nameEn: string;
  category: string;
  displayedPartNumber: string;
  cleanPartNumber: string;
  merchantSku: string;
  manufacturerName: string;
  partCondition: PartCondition;
  qualityGrade: QualityGrade;
  countryOfManufacture: string;
  warrantyDays: number;
  preparationTimeHours: number;
  description: string;
  warehouseName: string;
  zoneOrAisle: string;
  shelfCode: string;
  availableQty: number;
  lowStockAlert: number;
  reorderQty: number;
  costPriceYer: number;
  sellingPriceYer: number;
  b2bPriceYer: number;
  images: ProductImageItem[];
  compatibleVehicles: CompatibleVehicleItem[];
}

export default interface AuthResponse {
  invontry: AddProductFormData;
  token: string; // رمز الوصول (JWT)
  refresh_token?: string; // لتجديد الجلسة بأمان
}
export interface MasterCatalogSuggestion {
  id: string;
  oemDisplay: string;
  nameAr: string;
  nameEn: string;
  category: string;
  defaultManufacturer: string;
  defaultCountry: string;
  vehicles: CompatibleVehicleItem[];
}

export const MASTER_CATALOG_MOCK: MasterCatalogSuggestion[] = [
  {
    id: 'CAT-BRK-01',
    oemDisplay: '04465-02220',
    nameAr: 'طقم فحمات فرامل أمامية',
    nameEn: 'Front Brake Pad Set',
    category: 'أنظمة الفرامل',
    defaultManufacturer: 'Toyota Genuine',
    defaultCountry: 'اليابان (Japan)',
    vehicles: [
      { id: 'v1', model: 'تويوتا كورولا (XV/E170)', years: '2014 - 2019', engine: '1.8L / 2.0L' },
      { id: 'v2', model: 'تويوتا كامري (XV50)', years: '2012 - 2017', engine: '2.5L 2AR-FE' },
    ],
  },
  {
    id: 'CAT-FLT-01',
    oemDisplay: '90915-YZZD2',
    nameAr: 'فلتر زيت محرك أصلي',
    nameEn: 'Engine Oil Filter',
    category: 'الفلاتر والزيوت',
    defaultManufacturer: 'Denso',
    defaultCountry: 'تايلاند (Thailand)',
    vehicles: [
      { id: 'v3', model: 'تويوتا هايلكس / فورتشنر', years: '2016 - 2024', engine: '2.7L 2TR-FE' },
      { id: 'v4', model: 'تويوتا برادو', years: '2010 - 2023', engine: '2.7L / 4.0L' },
    ],
  },
  {
    id: 'CAT-SPK-01',
    oemDisplay: '90919-01253',
    nameAr: 'طقم بواجي إشعال ليزر إيريديوم',
    nameEn: 'Laser Iridium Spark Plug Set',
    category: 'الكهرباء والإشعال',
    defaultManufacturer: 'NGK',
    defaultCountry: 'اليابان (Japan)',
    vehicles: [
      { id: 'v5', model: 'تويوتا كامري / راف فور', years: '2018 - 2024', engine: '2.5L A25A-FKS' },
    ],
  },
];