export interface SalesPoint {
  label: string;
  sales: number;
  orders: number;
}

export interface OrderStatusItem {
  id: string;
  label: string;
  percentage: number;
  count: number;
  color: string;
}

export interface RecentOrderItem {
  id: string;
  customerName: string;
  carModel: string;
  amount: string;
  paymentMethod: string;
  fitmentStatus: 'verified' | 'checking';
  orderStatus: 'preparing' | 'delivered' | 'awaiting_receipt';
}

export interface LowStockItem {
  id: string;
  partName: string;
  remaining: number;
  maxThreshold: number;
  remainingLabel: string;
}

export interface PendingReceiptItem {
  id: string;
  customerName: string;
  carModel: string;
  paymentSource: string;
  amount: string;
}

export const MANAGER_INFO = {
  name: 'سياف محمد',
  lastUpdated: 'اليوم 10:30 صباحاً',
  dateRangeLabel: 'آخر 30 يوماً (ديسمبر 2026)',
  unreadNotifications: 4,
};

export const KPI_DATA = {
  monthlySales: {
    title: 'إجمالي المبيعات الشهرية',
    value: '18,450,000',
    currency: 'ر.ي',
    change: '+14.2%',
    compareText: 'مقارنة بالشهر السابق',
  },
  totalOrders: {
    title: 'إجمالي الطلبات',
    value: '842',
    unit: 'طلب',
    change: '+8.4%',
    compareText: 'مقارنة بالشهر السابق',
  },
  averageOrderValue: {
    title: 'متوسط قيمة الطلب (AOV)',
    value: '21,910',
    currency: 'ر.ي',
    change: '+2.6%',
    compareText: 'مقارنة بالشهر السابق',
  },
  alertsSummary: {
    title: 'تنبيهات المخزون والإيصالات',
    lowStockCount: 12,
    pendingReceiptsCount: 5,
    badgeLabel: 'قطعة منخفضة',
  },
};

export const SALES_ANALYTICS_DATA: SalesPoint[] = [
  { label: 'مارس', sales: 410000, orders: 220000 },
  { label: 'أبريل', sales: 320000, orders: 430000 },
  { label: 'مايو', sales: 430000, orders: 310000 },
  { label: 'يونيو', sales: 360000, orders: 490000 },
  { label: 'يوليو', sales: 640000, orders: 410000 },
  { label: 'أغسطس', sales: 390000, orders: 590000 },
  { label: 'سبتمبر', sales: 790000, orders: 560000 },
  { label: 'أكتوبر', sales: 510000, orders: 640000 },
  { label: 'نوفمبر', sales: 690000, orders: 810000 },
];

export const ORDER_STATUS_DISTRIBUTION: OrderStatusItem[] = [
  {
    id: 'delivered',
    label: 'تم التوصيل',
    percentage: 48,
    count: 404,
    color: '#118C6D',
  },
  {
    id: 'processing',
    label: 'قيد المعالجة',
    percentage: 26,
    count: 219,
    color: '#3B82F6',
  },
  {
    id: 'pending',
    label: 'بانتظار التأكيد',
    percentage: 18,
    count: 152,
    color: '#F59E0B',
  },
  {
    id: 'returned',
    label: 'مرتجع',
    percentage: 8,
    count: 67,
    color: '#EF5B5B',
  },
];

export const RECENT_ORDERS_DATA: RecentOrderItem[] = [
  {
    id: '#ORD-4821',
    customerName: 'أحمد صالح اليعري',
    carModel: 'تويوتا كورولا 2018',
    amount: '125,000 ر.ي',
    paymentMethod: 'تحويل بنكي',
    fitmentStatus: 'verified',
    orderStatus: 'preparing',
  },
  {
    id: '#ORD-4820',
    customerName: 'خالد محمد الشامي',
    carModel: 'هيونداي إلنترا 2016',
    amount: '45,000 ر.ي',
    paymentMethod: 'نقداً عند الاستلام',
    fitmentStatus: 'verified',
    orderStatus: 'delivered',
  },
  {
    id: '#ORD-4819',
    customerName: 'سالم عوض باوزير',
    carModel: 'نيسان صني 2017',
    amount: '82,000 ر.ي',
    paymentMethod: 'تحويل بنكي',
    fitmentStatus: 'checking',
    orderStatus: 'awaiting_receipt',
  },
  {
    id: '#ORD-4818',
    customerName: 'عصام عبد الله',
    carModel: 'كيا سيراتو 2019',
    amount: '19,500 ر.ي',
    paymentMethod: 'نقطة بيع',
    fitmentStatus: 'verified',
    orderStatus: 'delivered',
  },
];

export const LOW_STOCK_ITEMS: LowStockItem[] = [
  {
    id: 'low-1',
    partName: 'فحمات فرامل أمامية كورولا',
    remaining: 3,
    maxThreshold: 10,
    remainingLabel: '3 قطع متبقية',
  },
  {
    id: 'low-2',
    partName: 'فلتر زيت نيسان',
    remaining: 2,
    maxThreshold: 10,
    remainingLabel: '2 قطعة متبقية',
  },
  {
    id: 'low-3',
    partName: 'شمعات احتراق هيونداي',
    remaining: 2,
    maxThreshold: 10,
    remainingLabel: '2 قطعة متبقية',
  },
];

export const PENDING_RECEIPTS_ITEMS: PendingReceiptItem[] = [
  {
    id: 'rec-1',
    customerName: 'أحمد صالح اليعري',
    carModel: 'تويوتا كورولا 2018',
    paymentSource: 'تحويل بنكي',
    amount: '125,000 ر.ي',
  },
  {
    id: 'rec-2',
    customerName: 'سالم عوض باوزير',
    carModel: 'نيسان صني 2017',
    paymentSource: 'تحويل بنكي',
    amount: '82,000 ر.ي',
  },
];