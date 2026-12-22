// ==========================================
// 1. أنواع البيانات (Types)
// ==========================================
export type StockStatus = 'available' | 'low' | 'out';

export interface InventoryStockItem {
  id: string;
  partName: string;
  oemNumber: string;
  sku: string;
  category: string;
  brand: string;
  shelfLocation: string;
  onHand: number;      // الفعلي بالمستودع
  reserved: number;    // المحجوز للطلبات
  threshold: number;   // حد التنبيه المنخفض
  suggestedReorder: number; // الكمية المقترح توريدها عند النقص
  lastUpdated: string;
}

export type MovementType =
  | 'purchase_receipt'
  | 'sale_dispatch'
  | 'reservation'
  | 'customer_return'
  | 'stock_adjustment'
  | 'damage_writeoff';

export type MovementTimeRange = 'today' | '7d' | '30d' | 'all';

export interface InventoryMovementItem {
  id: string;
  dateLabel: string;
  timeRangeBucket: 'today' | '7d' | '30d';
  partName: string;
  oemNumber: string;
  movementType: MovementType;
  delta: number;
  balanceAfter: number;
  reference: string;
  performedBy: string;
  notes: string;
}

// دالة مساعدة لحساب حالة التوفر من الأرقام
export function getStockStatus(item: InventoryStockItem): StockStatus {
  const available = Math.max(0, item.onHand - item.reserved);
  if (available === 0) return 'out';
  if (available <= item.threshold) return 'low';
  return 'available';
}

// ==========================================
// 2. بيانات جدول أرصدة القطع بالمستودع
// ==========================================
export const INVENTORY_STOCK_DATA: InventoryStockItem[] = [
  {
    id: 'stk-1',
    partName: 'فحمات فرامل أمامية - تويوتا',
    oemNumber: '04465-02390',
    sku: 'BRK-TY-021',
    category: 'نظام الفرامل',
    brand: 'تويوتا',
    shelfLocation: 'رف A-12',
    onHand: 184,
    reserved: 12,
    threshold: 15,
    suggestedReorder: 0,
    lastUpdated: 'اليوم 10:15 ص',
  },
  {
    id: 'stk-2',
    partName: 'فلتر زيت أصلي - نيسان',
    oemNumber: '15208-65F0A',
    sku: 'OIL-NS-004',
    category: 'الفلاتر والزيوت',
    brand: 'نيسان',
    shelfLocation: 'رف B-04',
    onHand: 42,
    reserved: 2,
    threshold: 10,
    suggestedReorder: 0,
    lastUpdated: 'اليوم 09:40 ص',
  },
  {
    id: 'stk-3',
    partName: 'شمعات احتراق ليزر إيريديوم - هيونداي',
    oemNumber: '18846-11070',
    sku: 'SPK-HY-110',
    category: 'الكهرباء والإشعال',
    brand: 'هيونداي',
    shelfLocation: 'رف C-01',
    onHand: 14,
    reserved: 4,
    threshold: 15,
    suggestedReorder: 25,
    lastUpdated: 'أمس 04:20 م',
  },
  {
    id: 'stk-4',
    partName: 'دينامو كهرباء 12V - كيا',
    oemNumber: '37300-2G600',
    sku: 'ALT-KIA-202',
    category: 'الكهرباء والإشعال',
    brand: 'كيا',
    shelfLocation: 'رف A-08',
    onHand: 28,
    reserved: 0,
    threshold: 5,
    suggestedReorder: 0,
    lastUpdated: 'أمس 11:30 ص',
  },
  {
    id: 'stk-5',
    partName: 'فلتر هواء محرك - تويوتا هايلوكس',
    oemNumber: '17801-0C010',
    sku: 'AIR-TY-010',
    category: 'الفلاتر والزيوت',
    brand: 'تويوتا',
    shelfLocation: 'رف B-11',
    onHand: 95,
    reserved: 5,
    threshold: 12,
    suggestedReorder: 0,
    lastUpdated: '21 ديسمبر',
  },
  {
    id: 'stk-6',
    partName: 'مساعد صدمات أمامي - هوندا سيفيك',
    oemNumber: '51610-TBA-A01',
    sku: 'SHK-HD-301',
    category: 'التعليق والمساعدات',
    brand: 'هوندا',
    shelfLocation: 'رف D-02',
    onHand: 0,
    reserved: 0,
    threshold: 5,
    suggestedReorder: 15,
    lastUpdated: '20 ديسمبر',
  },
  {
    id: 'stk-7',
    partName: 'طرمبة ماء محرك - تويوتا كورولا',
    oemNumber: '16100-39466',
    sku: 'WMP-TY-088',
    category: 'نظام التبريد',
    brand: 'تويوتا',
    shelfLocation: 'رف C-05',
    onHand: 4,
    reserved: 1,
    threshold: 8,
    suggestedReorder: 16,
    lastUpdated: 'اليوم 08:30 ص',
  },
  {
    id: 'stk-8',
    partName: 'سير مكينة أصلي - هيونداي إلنترا',
    oemNumber: '25212-2E020',
    sku: 'BLT-HY-045',
    category: 'أجزاء المحرك',
    brand: 'هيونداي',
    shelfLocation: 'رف B-04',
    onHand: 3,
    reserved: 0,
    threshold: 10,
    suggestedReorder: 20,
    lastUpdated: 'أمس 06:10 م',
  },
  {
    id: 'stk-9',
    partName: 'هوب فرامل خلفي - نيسان صني',
    oemNumber: '43206-1HA0A',
    sku: 'BRK-NS-119',
    category: 'نظام الفرامل',
    brand: 'نيسان',
    shelfLocation: 'رف A-12',
    onHand: 0,
    reserved: 0,
    threshold: 6,
    suggestedReorder: 12,
    lastUpdated: '19 ديسمبر',
  },
  {
    id: 'stk-10',
    partName: 'رديتر تبريد ألمنيوم - كيا سيراتو',
    oemNumber: '25310-A7000',
    sku: 'RAD-KIA-014',
    category: 'نظام التبريد',
    brand: 'كيا',
    shelfLocation: 'رف D-02',
    onHand: 2,
    reserved: 0,
    threshold: 6,
    suggestedReorder: 10,
    lastUpdated: '18 ديسمبر',
  },
  {
    id: 'stk-11',
    partName: 'مقص سفلي أمامي - تويوتا كامري',
    oemNumber: '48068-06190',
    sku: 'SUS-TY-214',
    category: 'التعليق والمساعدات',
    brand: 'تويوتا',
    shelfLocation: 'رف A-08',
    onHand: 0,
    reserved: 0,
    threshold: 4,
    suggestedReorder: 10,
    lastUpdated: '17 ديسمبر',
  },
  {
    id: 'stk-12',
    partName: 'كويل إشعال أصلي - هيونداي سوناتا',
    oemNumber: '27300-2G000',
    sku: 'IGN-HY-091',
    category: 'الكهرباء والإشعال',
    brand: 'هيونداي',
    shelfLocation: 'رف C-01',
    onHand: 6,
    reserved: 2,
    threshold: 10,
    suggestedReorder: 18,
    lastUpdated: 'اليوم 11:05 ص',
  },
];

// ==========================================
// 3. بيانات سجل حركات المخزون التفصيلي
// ==========================================
export const INVENTORY_MOVEMENTS_DATA: InventoryMovementItem[] = [
  {
    id: '#TRX-9482',
    dateLabel: 'اليوم 10:15 ص',
    timeRangeBucket: 'today',
    partName: 'فحمات فرامل أمامية - تويوتا',
    oemNumber: '04465-02390',
    movementType: 'purchase_receipt',
    delta: 50,
    balanceAfter: 184,
    reference: '#PO-109',
    performedBy: 'سياف محمد',
    notes: 'فاتورة توريد المورد - اليماني',
  },
  {
    id: '#TRX-9481',
    dateLabel: 'اليوم 09:40 ص',
    timeRangeBucket: 'today',
    partName: 'فلتر زيت أصلي - نيسان',
    oemNumber: '15208-65F0A',
    movementType: 'sale_dispatch',
    delta: -2,
    balanceAfter: 42,
    reference: '#ORD-4821',
    performedBy: 'النظام - سلة',
    notes: 'طلب مبيعات العميل',
  },
  {
    id: '#TRX-9480',
    dateLabel: 'أمس 04:20 م',
    timeRangeBucket: '7d',
    partName: 'شمعات احتراق ليزر إيريديوم - هيونداي',
    oemNumber: '18846-11070',
    movementType: 'reservation',
    delta: -4,
    balanceAfter: 14,
    reference: '#ORD-4820',
    performedBy: 'النظام - حجز',
    notes: 'محجوز لطلب قيد التجهيز',
  },
  {
    id: '#TRX-9479',
    dateLabel: 'أمس 11:30 ص',
    timeRangeBucket: '7d',
    partName: 'دينامو كهرباء 12V - كيا',
    oemNumber: '37300-2G600',
    movementType: 'customer_return',
    delta: 1,
    balanceAfter: 28,
    reference: '#RET-204',
    performedBy: 'سياف محمد',
    notes: 'مرتجع سليم - لم يتم التركيب',
  },
  {
    id: '#TRX-9478',
    dateLabel: '21 ديسمبر',
    timeRangeBucket: '7d',
    partName: 'فلتر هواء محرك - تويوتا هايلوكس',
    oemNumber: '17801-0C010',
    movementType: 'stock_adjustment',
    delta: 5,
    balanceAfter: 95,
    reference: '#INV-ST-32',
    performedBy: 'سياف محمد',
    notes: 'تعديل جرد دوري رف B-11',
  },
  {
    id: '#TRX-9477',
    dateLabel: '20 ديسمبر',
    timeRangeBucket: '7d',
    partName: 'مساعد صدمات أمامي - هوندا سيفيك',
    oemNumber: '51610-TBA-A01',
    movementType: 'damage_writeoff',
    delta: -1,
    balanceAfter: 0,
    reference: '#SCR-012',
    performedBy: 'سياف محمد',
    notes: 'تلف أثناء النقل والتحميل',
  },
  {
    id: '#TRX-9476',
    dateLabel: '16 ديسمبر',
    timeRangeBucket: '30d',
    partName: 'طرمبة ماء محرك - تويوتا كورولا',
    oemNumber: '16100-39466',
    movementType: 'purchase_receipt',
    delta: 20,
    balanceAfter: 24,
    reference: '#PO-105',
    performedBy: 'سياف محمد',
    notes: 'توريد دفعة ديسمبر - مورد قطع أصلي',
  },
  {
    id: '#TRX-9475',
    dateLabel: '14 ديسمبر',
    timeRangeBucket: '30d',
    partName: 'سير مكينة أصلي - هيونداي إلنترا',
    oemNumber: '25212-2E020',
    movementType: 'sale_dispatch',
    delta: -6,
    balanceAfter: 3,
    reference: '#ORD-4799',
    performedBy: 'النظام - سلة',
    notes: 'طلب جملة لورشة صيانة',
  },
  {
    id: '#TRX-9474',
    dateLabel: '10 ديسمبر',
    timeRangeBucket: '30d',
    partName: 'رديتر تبريد ألمنيوم - كيا سيراتو',
    oemNumber: '25310-A7000',
    movementType: 'stock_adjustment',
    delta: -2,
    balanceAfter: 2,
    reference: '#INV-ST-29',
    performedBy: 'سياف محمد',
    notes: 'تسوية فروقات جرد شهري رف D-02',
  },
];

// ==========================================
// 4. أرقام الملخصات العلوية (KPIs)
// ==========================================
export const STOCK_KPI_SUMMARY = {
  totalUnits: '4,820',
  growthBadge: '+6.8%',
  growthText: 'مقارنة بالشهر السابق',
  availableUnits: '4,635',
  reservedUnits: '185',
  lowCount: 12,
  outCount: 3,
};

export const MOVEMENTS_KPI_SUMMARY = {
  monthlyReceipts: '+1,240',
  receiptsGrowth: '+12.4%',
  receiptsCompare: 'مقارنة بالشهر السابق',
  dispatchedOrders: '-865',
  adjustmentsPlus: '+42',
  adjustmentsMinus: '-18',
  damagedCount: '-9',
};

export const LOW_STOCK_KPI_SUMMARY = {
  totalAlerts: 15,
  criticalOutCount: 3,
  lowWarningCount: 12,
  suggestedTotalQty: 185,
};

