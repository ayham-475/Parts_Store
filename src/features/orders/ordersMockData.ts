// ==========================================
// 1. أنواع البيانات المطابقة لقاعدة البيانات
// ==========================================
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready_to_ship'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'partially_returned'
  | 'returned';

export type OrderPaymentStatus =
  | 'pending'
  | 'partially_paid'
  | 'paid'
  | 'failed'
  | 'partially_refunded'
  | 'refunded';

export type PaymentRecordStatus =
  | 'pending'
  | 'submitted'
  | 'verified'
  | 'failed'
  | 'refunded';

export type PaymentMethod =
  | 'cash_on_delivery'
  | 'cash'
  | 'bank_transfer'
  | 'mobile_wallet'
  | 'card'
  | 'other';

export type DeliveryMethod = 'delivery' | 'pickup';
export type OrderSource = 'storefront' | 'pos' | 'phone_whatsapp' | 'external';

export interface DeliveryDriver {
  id: string;
  name: string;
  phone: string;
  area: string;
  activeOrdersCount: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  productNameSnapshot: string;
  skuSnapshot: string;
  partNumberSnapshot: string; // OEM
  conditionSnapshot: 'new_original' | 'new_aftermarket' | 'used' | 'refurbished';
  quantity: number;
  unitPriceYer: number;
  lineTotalYer: number;
  warrantyDaysSnapshot: number;
  shelfLocation: string;
  isFitmentVerified: boolean;
  fitmentNotes: string;
}

export interface OrderStatusLog {
  id: string;
  previousStatus: OrderStatus | null;
  newStatus: OrderStatus;
  changedByName: string;
  notes: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  paymentMethod: PaymentMethod;
  paymentProvider: string;
  paymentReference: string;
  amountYer: number;
  paymentStatus: PaymentRecordStatus;
  receiptNote?: string;
  hasReceiptImage: boolean;
  submittedAt: string;
  verifiedByName?: string;
  verifiedAt?: string;
}

export interface OrderRecord {
  id: string; // URL-safe id e.g. ORD-4821
  orderNumber: string; // Display e.g. #ORD-4821
  source: OrderSource;
  orderStatus: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  deliveryMethod: DeliveryMethod;
  subtotalYer: number;
  deliveryFeeYer: number;
  discountAmountYer: number;
  grandTotalYer: number;
  customerName: string;
  customerPhone: string;
  shippingGovernorate: string;
  shippingCity: string;
  shippingDistrict: string;
  shippingAddressLine: string;
  shippingLandmark?: string;
  vehicleLabel: string;
  vehicleEngine?: string;
  vehicleVin?: string;
  customerNotes?: string;
  assignedDriverId?: string | null;
  placedAt: string;
  placedAtTimestamp: number;
  items: OrderItem[];
  payment: PaymentRecord;
  statusLogs: OrderStatusLog[];
}

export interface PosCatalogProduct {
  id: string;
  partName: string;
  oemNumber: string;
  sku: string;
  barcode: string;
  category: string;
  partBrand: string;
  condition: 'new_original' | 'new_aftermarket';
  priceYer: number;
  availableStock: number;
  shelfLocation: string;
  warrantyDays: number;
  compatibleVehicles: {
    brand: string;
    model: string;
    yearFrom: number;
    yearTo: number;
  }[];
  isUniversal?: boolean;
}

export interface PosCustomer {
  id: string;
  name: string;
  phone: string;
  city: string;
  savedVehicles: string[];
}

export type ReturnReasonCategory =
  | 'defective'
  | 'wrong_part'
  | 'does_not_fit'
  | 'damaged_in_delivery'
  | 'other';

export type ReturnRequestStatus =
  | 'pending_review'
  | 'approved'
  | 'rejected'
  | 'received'
  | 'refunded'
  | 'closed';

export type InspectionDecision =
  | 'pending'
  | 'good_restock'
  | 'damaged_writeoff'
  | 'rejected';

export type ReturnResolutionAction =
  | 'pending'
  | 'restock_refund'
  | 'replace_part'
  | 'writeoff_damage'
  | 'reject_no_refund';

export interface ReturnRequestRecord {
  id: string; // e.g. RET-204
  returnNumber: string; // e.g. #RET-204
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  partName: string;
  oemNumber: string;
  vehicleLabel: string;
  quantityRequested: number;
  itemUnitPriceYer: number;
  reasonCategory: ReturnReasonCategory;
  customerDescription: string;
  requestStatus: ReturnRequestStatus;
  inspectionDecision: InspectionDecision;
  resolutionAction: ReturnResolutionAction;
  refundAmountYer: number;
  resolutionNotes: string;
  resolvedByName?: string;
  createdAt: string;
  resolvedAt?: string;
}

// ==========================================
// 2. قواميس التسميات والألوان العربية
// ==========================================
export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  pending: {
    label: 'معلق',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dotClass: 'bg-amber-500',
  },
  confirmed: {
    label: 'مؤكد',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200/80',
    dotClass: 'bg-sky-500',
  },
  processing: {
    label: 'قيد التجهيز',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/80',
    dotClass: 'bg-blue-500',
  },
  ready_to_ship: {
    label: 'جاهز للشحن',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    dotClass: 'bg-indigo-500',
  },
  shipped: {
    label: 'مشحون',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200/80',
    dotClass: 'bg-violet-500',
  },
  delivered: {
    label: 'مُسلّم',
    badgeClass: 'bg-[#E6F5EE] text-[#0D6B54] border-[#C7E4D8]',
    dotClass: 'bg-[#0F6D56]',
  },
  cancelled: {
    label: 'ملغى',
    badgeClass: 'bg-rose-50 text-rose-600 border-rose-200/80',
    dotClass: 'bg-rose-500',
  },
  partially_returned: {
    label: 'مرتجع جزئياً',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200/80',
    dotClass: 'bg-orange-500',
  },
  returned: {
    label: 'مرتجع',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dotClass: 'bg-rose-600',
  },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash_on_delivery: 'عند الاستلام (COD)',
  cash: 'نقداً بالمحل',
  bank_transfer: 'تحويل بنكي',
  mobile_wallet: 'محفظة إلكترونية',
  card: 'بطاقة',
  other: 'أخرى',
};

export const PAYMENT_STATUS_META: Record<
  OrderPaymentStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'بانتظار الدفع',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  partially_paid: {
    label: 'مدفوع جزئياً',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200/80',
  },
  paid: {
    label: 'مدفوع',
    badgeClass: 'bg-[#E6F5EE] text-[#0D6B54] border-[#C7E4D8]',
  },
  failed: {
    label: 'مرفوض / فشل',
    badgeClass: 'bg-rose-50 text-rose-600 border-rose-200/80',
  },
  partially_refunded: {
    label: 'مسترد جزئياً',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200/80',
  },
  refunded: {
    label: 'مسترد بالكامل',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

export const CONDITION_LABELS: Record<OrderItem['conditionSnapshot'], string> = {
  new_original: 'جديد أصلي',
  new_aftermarket: 'تجاري / بديل',
  used: 'مستعمل',
  refurbished: 'مجدد',
};

export const RETURN_REASON_LABELS: Record<ReturnReasonCategory, string> = {
  defective: 'قطعة معيبة',
  wrong_part: 'قطعة خاطئة',
  does_not_fit: 'لا تطابق السيارة',
  damaged_in_delivery: 'تضرر أثناء التوصيل',
  other: 'سبب آخر',
};

export const RETURN_STATUS_META: Record<
  ReturnRequestStatus,
  { label: string; badgeClass: string }
> = {
  pending_review: {
    label: 'جديد / بانتظار المراجعة',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  received: {
    label: 'قيد الفحص الفني',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/80',
  },
  approved: {
    label: 'مقبول',
    badgeClass: 'bg-[#E6F5EE] text-[#0D6B54] border-[#C7E4D8]',
  },
  refunded: {
    label: 'مقبول وتم الاسترداد',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200/80',
  },
  rejected: {
    label: 'مرفوض',
    badgeClass: 'bg-rose-50 text-rose-600 border-rose-200/80',
  },
  closed: {
    label: 'مغلق',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export const INSPECTION_DECISION_META: Record<
  InspectionDecision,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'بانتظار الفحص',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  good_restock: {
    label: 'سليم (قابل للبيع)',
    badgeClass: 'bg-[#E6F5EE] text-[#0D6B54] border-[#C7E4D8]',
  },
  damaged_writeoff: {
    label: 'تالف / غير قابل للبيع',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200/80',
  },
  rejected: {
    label: 'مرفوض فنياً',
    badgeClass: 'bg-rose-50 text-rose-600 border-rose-200/80',
  },
};

export const RESOLUTION_ACTION_LABELS: Record<ReturnResolutionAction, string> = {
  pending: 'لم يُحدد بعد',
  restock_refund: 'إعادة للمخزون + استرداد مالي',
  replace_part: 'استبدال بقطعة متوافقة',
  writeoff_damage: 'شطب كمخزون تالف + تعويض',
  reject_no_refund: 'رفض الطلب وإرجاعه للعميل',
};

// ==========================================
// 3. دوال مساعدة مشتركة
// ==========================================
export function formatYER(value: number): string {
  return `${Math.round(value).toLocaleString('en-US')} ر.ي`;
}

export function isOrderFitmentVerified(order: OrderRecord): boolean {
  return order.items.length > 0 && order.items.every((item) => item.isFitmentVerified);
}

export function exportRowsToCsv(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const escapeCell = (cell: string | number) =>
    `"${String(cell ?? '').replaceAll('"', '""')}"`;

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join(
      '\n'
    );

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ==========================================
// 4. بيانات مندوبي التوصيل
// ==========================================
export const DELIVERY_DRIVERS: DeliveryDriver[] = [
  {
    id: 'drv-1',
    name: 'علي حسن المقطري',
    phone: '777412890',
    area: 'السبعين / حدة / بيت بوس',
    activeOrdersCount: 3,
  },
  {
    id: 'drv-2',
    name: 'يوسف عبد الله الحيمي',
    phone: '771883214',
    area: 'التحرير / شميله / الأصبحي',
    activeOrdersCount: 2,
  },
  {
    id: 'drv-3',
    name: 'مروان خالد العنسي',
    phone: '734990512',
    area: 'مذبح / الستين / الحصبة',
    activeOrdersCount: 1,
  },
];

// ==========================================
// 5. بيانات الطلبات الافتراضية الموحّدة
// ==========================================
export const ORDERS_MOCK_DATA: OrderRecord[] = [
  {
    id: 'ORD-4821',
    orderNumber: '#ORD-4821',
    source: 'storefront',
    orderStatus: 'processing',
    paymentStatus: 'pending',
    deliveryMethod: 'delivery',
    subtotalYer: 122000,
    deliveryFeeYer: 3000,
    discountAmountYer: 0,
    grandTotalYer: 125000,
    customerName: 'أحمد صالح اليعري',
    customerPhone: '775234891',
    shippingGovernorate: 'أمانة العاصمة',
    shippingCity: 'صنعاء',
    shippingDistrict: 'السبعين - حدة',
    shippingAddressLine: 'شارع صفر، خلف مركز الليبي للتسوق، مبنى 14',
    shippingLandmark: 'بجوار صيدلية الأمل',
    vehicleLabel: 'تويوتا كورولا 2018',
    vehicleEngine: '1.6L 1ZR-FE بنزين',
    vehicleVin: 'JTDBR32E802145982',
    customerNotes: 'يرجى التأكد من رقم الفحمات قبل الإرسال والتواصل قبل الوصول بنصف ساعة.',
    assignedDriverId: 'drv-1',
    placedAt: 'اليوم 10:15 ص',
    placedAtTimestamp: 1766560500000,
    items: [
      {
        id: 'oi-4821-1',
        productId: 'prod-1',
        productNameSnapshot: 'فحمات فرامل أمامية - تويوتا كورولا',
        skuSnapshot: 'BRK-TY-021',
        partNumberSnapshot: '04465-02390',
        conditionSnapshot: 'new_original',
        quantity: 1,
        unitPriceYer: 48000,
        lineTotalYer: 48000,
        warrantyDaysSnapshot: 30,
        shelfLocation: 'رف A-12',
        isFitmentVerified: true,
        fitmentNotes: 'متطابق حسب رقم الشاصي (الجيل 11 - 2014 إلى 2019).',
      },
      {
        id: 'oi-4821-2',
        productId: 'prod-7',
        productNameSnapshot: 'طرمبة ماء محرك - تويوتا كورولا',
        skuSnapshot: 'WMP-TY-088',
        partNumberSnapshot: '16100-39466',
        conditionSnapshot: 'new_original',
        quantity: 1,
        unitPriceYer: 74000,
        lineTotalYer: 74000,
        warrantyDaysSnapshot: 90,
        shelfLocation: 'رف C-05',
        isFitmentVerified: false,
        fitmentNotes: '',
      },
    ],
    payment: {
      id: 'pay-4821',
      paymentMethod: 'bank_transfer',
      paymentProvider: 'بنك الكريمي الإسلامي',
      paymentReference: 'KRM-98421077',
      amountYer: 125000,
      paymentStatus: 'submitted',
      receiptNote: 'تحويل باسم أحمد صالح اليعري من حساب كريمي جاري',
      hasReceiptImage: true,
      submittedAt: 'اليوم 10:22 ص',
    },
    statusLogs: [
      {
        id: 'log-1',
        previousStatus: null,
        newStatus: 'pending',
        changedByName: 'النظام - المتجر',
        notes: 'تم إنشاء الطلب من واجهة المتجر مع رفع إيصال تحويل بنكي.',
        createdAt: 'اليوم 10:15 ص',
      },
      {
        id: 'log-2',
        previousStatus: 'pending',
        newStatus: 'confirmed',
        changedByName: 'سياف محمد',
        notes: 'تم تأكيد توفر القطع في المستودع والبدء بمراجعة التوافق.',
        createdAt: 'اليوم 10:40 ص',
      },
      {
        id: 'log-3',
        previousStatus: 'confirmed',
        newStatus: 'processing',
        changedByName: 'سياف محمد',
        notes: 'تم حجز القطع وجارٍ التحقق النهائي من طرمبة الماء والإيصال.',
        createdAt: 'اليوم 11:05 ص',
      },
    ],
  },
  {
    id: 'ORD-4820',
    orderNumber: '#ORD-4820',
    source: 'storefront',
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    deliveryMethod: 'delivery',
    subtotalYer: 42500,
    deliveryFeeYer: 2500,
    discountAmountYer: 0,
    grandTotalYer: 45000,
    customerName: 'خالد محمد الشامي',
    customerPhone: '771650432',
    shippingGovernorate: 'أمانة العاصمة',
    shippingCity: 'صنعاء',
    shippingDistrict: 'الأصبحي',
    shippingAddressLine: 'شارع المقالح، جولة المصباحي',
    vehicleLabel: 'هيونداي إلنترا 2016',
    vehicleEngine: '1.8L Nu بنزين',
    vehicleVin: 'KMHD35LH1GU294115',
    assignedDriverId: 'drv-2',
    placedAt: 'أمس 04:20 م',
    placedAtTimestamp: 1766496000000,
    items: [
      {
        id: 'oi-4820-1',
        productId: 'prod-3',
        productNameSnapshot: 'شمعات احتراق ليزر إيريديوم - هيونداي',
        skuSnapshot: 'SPK-HY-110',
        partNumberSnapshot: '18846-11070',
        conditionSnapshot: 'new_original',
        quantity: 4,
        unitPriceYer: 7000,
        lineTotalYer: 28000,
        warrantyDaysSnapshot: 15,
        shelfLocation: 'رف C-01',
        isFitmentVerified: true,
        fitmentNotes: 'متطابق لمحرك 1.8 و 2.0.',
      },
      {
        id: 'oi-4820-2',
        productId: 'prod-8',
        productNameSnapshot: 'سير مكينة أصلي - هيونداي إلنترا',
        skuSnapshot: 'BLT-HY-045',
        partNumberSnapshot: '25212-2E020',
        conditionSnapshot: 'new_original',
        quantity: 1,
        unitPriceYer: 14500,
        lineTotalYer: 14500,
        warrantyDaysSnapshot: 30,
        shelfLocation: 'رف B-04',
        isFitmentVerified: true,
        fitmentNotes: 'تم التحقق بالمقاس الأصلي.',
      },
    ],
    payment: {
      id: 'pay-4820',
      paymentMethod: 'cash_on_delivery',
      paymentProvider: 'تحصيل عبر المندوب',
      paymentReference: 'COD-4820',
      amountYer: 45000,
      paymentStatus: 'verified',
      hasReceiptImage: false,
      submittedAt: 'أمس 04:20 م',
      verifiedByName: 'يوسف الحيمي (مندوب)',
      verifiedAt: 'أمس 07:10 م',
    },
    statusLogs: [
      {
        id: 'log-20-1',
        previousStatus: null,
        newStatus: 'pending',
        changedByName: 'النظام - المتجر',
        notes: 'طلب جديد بالدفع عند الاستلام.',
        createdAt: 'أمس 04:20 م',
      },
      {
        id: 'log-20-2',
        previousStatus: 'shipped',
        newStatus: 'delivered',
        changedByName: 'يوسف عبد الله الحيمي',
        notes: 'تم التسليم واستلام المبلغ نقداً بالكامل.',
        createdAt: 'أمس 07:10 م',
      },
    ],
  },
  {
    id: 'ORD-4819',
    orderNumber: '#ORD-4819',
    source: 'storefront',
    orderStatus: 'pending',
    paymentStatus: 'pending',
    deliveryMethod: 'delivery',
    subtotalYer: 79000,
    deliveryFeeYer: 3000,
    discountAmountYer: 0,
    grandTotalYer: 82000,
    customerName: 'سالم عوض باوزير',
    customerPhone: '736119044',
    shippingGovernorate: 'أمانة العاصمة',
    shippingCity: 'صنعاء',
    shippingDistrict: 'الستين الغربي',
    shippingAddressLine: 'بالقرب من جولة الرويشان، مدخل 3',
    vehicleLabel: 'نيسان صني 2017',
    vehicleEngine: '1.5L HR15DE بنزين',
    vehicleVin: 'MDHBN13T8H0012478',
    assignedDriverId: null,
    placedAt: 'اليوم 08:50 ص',
    placedAtTimestamp: 1766555400000,
    items: [
      {
        id: 'oi-4819-1',
        productId: 'prod-2',
        productNameSnapshot: 'فلتر زيت أصلي - نيسان',
        skuSnapshot: 'OIL-NS-004',
        partNumberSnapshot: '15208-65F0A',
        conditionSnapshot: 'new_original',
        quantity: 2,
        unitPriceYer: 6500,
        lineTotalYer: 13000,
        warrantyDaysSnapshot: 0,
        shelfLocation: 'رف B-04',
        isFitmentVerified: false,
        fitmentNotes: '',
      },
      {
        id: 'oi-4819-2',
        productId: 'prod-9',
        productNameSnapshot: 'هوب فرامل خلفي - نيسان صني',
        skuSnapshot: 'BRK-NS-119',
        partNumberSnapshot: '43206-1HA0A',
        conditionSnapshot: 'new_aftermarket',
        quantity: 2,
        unitPriceYer: 33000,
        lineTotalYer: 66000,
        warrantyDaysSnapshot: 30,
        shelfLocation: 'رف A-12',
        isFitmentVerified: false,
        fitmentNotes: '',
      },
    ],
    payment: {
      id: 'pay-4819',
      paymentMethod: 'bank_transfer',
      paymentProvider: 'مصرف التضامن',
      paymentReference: 'TDMN-440219',
      amountYer: 82000,
      paymentStatus: 'submitted',
      receiptNote: 'إيصال مرفوع عبر صفحة الطلب، بانتظار مطابقة المحاسب.',
      hasReceiptImage: true,
      submittedAt: 'اليوم 09:05 ص',
    },
    statusLogs: [
      {
        id: 'log-19-1',
        previousStatus: null,
        newStatus: 'pending',
        changedByName: 'النظام - المتجر',
        notes: 'تم إنشاء الطلب بانتظار اعتماد الإيصال وتأكيد التوافق.',
        createdAt: 'اليوم 08:50 ص',
      },
    ],
  },
  {
    id: 'ORD-4818',
    orderNumber: '#ORD-4818',
    source: 'pos',
    orderStatus: 'delivered',
    paymentStatus: 'paid',
    deliveryMethod: 'pickup',
    subtotalYer: 19500,
    deliveryFeeYer: 0,
    discountAmountYer: 0,
    grandTotalYer: 19500,
    customerName: 'عصام عبد الله السماوي',
    customerPhone: '777812340',
    shippingGovernorate: 'أمانة العاصمة',
    shippingCity: 'صنعاء',
    shippingDistrict: 'استلام من المحل',
    shippingAddressLine: 'الفرع الرئيسي - شارع تعز',
    vehicleLabel: 'كيا سيراتو 2019',
    vehicleEngine: '1.6L Gamma',
    assignedDriverId: null,
    placedAt: '22 ديسمبر 02:10 م',
    placedAtTimestamp: 1766401800000,
    items: [
      {
        id: 'oi-4818-1',
        productId: 'prod-12',
        productNameSnapshot: 'كويل إشعال أصلي - هيونداي / كيا',
        skuSnapshot: 'IGN-HY-091',
        partNumberSnapshot: '27300-2G000',
        conditionSnapshot: 'new_original',
        quantity: 1,
        unitPriceYer: 19500,
        lineTotalYer: 19500,
        warrantyDaysSnapshot: 60,
        shelfLocation: 'رف C-01',
        isFitmentVerified: true,
        fitmentNotes: 'تمت المطابقة مع القطعة القديمة للعميل في المحل.',
      },
    ],
    payment: {
      id: 'pay-4818',
      paymentMethod: 'cash',
      paymentProvider: 'الصندوق الرئيسي',
      paymentReference: 'POS-4818',
      amountYer: 19500,
      paymentStatus: 'verified',
      hasReceiptImage: false,
      submittedAt: '22 ديسمبر 02:10 م',
      verifiedByName: 'سياف محمد',
      verifiedAt: '22 ديسمبر 02:10 م',
    },
    statusLogs: [
      {
        id: 'log-18-1',
        previousStatus: null,
        newStatus: 'delivered',
        changedByName: 'سياف محمد',
        notes: 'بيع مباشر من نقطة البيع بالمحل وتم التسليم فوراً.',
        createdAt: '22 ديسمبر 02:10 م',
      },
    ],
  },
  {
    id: 'ORD-4817',
    orderNumber: '#ORD-4817',
    source: 'phone_whatsapp',
    orderStatus: 'ready_to_ship',
    paymentStatus: 'paid',
    deliveryMethod: 'delivery',
    subtotalYer: 96000,
    deliveryFeeYer: 3000,
    discountAmountYer: 2000,
    grandTotalYer: 97000,
    customerName: 'ورشة النجم لصيانة السيارات',
    customerPhone: '774300981',
    shippingGovernorate: 'أمانة العاصمة',
    shippingCity: 'صنعاء',
    shippingDistrict: 'شميلة',
    shippingAddressLine: 'شارع شميلة التجاري - هنجر رقم 7',
    vehicleLabel: 'تويوتا هايلوكس 2020',
    vehicleEngine: '2.7L 2TR-FE بنزين',
    assignedDriverId: 'drv-3',
    placedAt: '22 ديسمبر 11:30 ص',
    placedAtTimestamp: 1766392200000,
    items: [
      {
        id: 'oi-4817-1',
        productId: 'prod-5',
        productNameSnapshot: 'فلتر هواء محرك - تويوتا هايلوكس',
        skuSnapshot: 'AIR-TY-010',
        partNumberSnapshot: '17801-0C010',
        conditionSnapshot: 'new_original',
        quantity: 4,
        unitPriceYer: 11000,
        lineTotalYer: 44000,
        warrantyDaysSnapshot: 0,
        shelfLocation: 'رف B-11',
        isFitmentVerified: true,
        fitmentNotes: 'طلب جملة عبر واتساب.',
      },
      {
        id: 'oi-4817-2',
        productId: 'prod-4',
        productNameSnapshot: 'دينامو كهرباء 12V - كيا / هيونداي',
        skuSnapshot: 'ALT-KIA-202',
        partNumberSnapshot: '37300-2G600',
        conditionSnapshot: 'new_aftermarket',
        quantity: 1,
        unitPriceYer: 52000,
        lineTotalYer: 52000,
        warrantyDaysSnapshot: 90,
        shelfLocation: 'رف A-08',
        isFitmentVerified: true,
        fitmentNotes: 'لعميل الورشة (أوبتيما 2017) - مؤكد.',
      },
    ],
    payment: {
      id: 'pay-4817',
      paymentMethod: 'bank_transfer',
      paymentProvider: 'بنك الكريمي الإسلامي',
      paymentReference: 'KRM-8812034',
      amountYer: 97000,
      paymentStatus: 'verified',
      hasReceiptImage: true,
      submittedAt: '22 ديسمبر 11:45 ص',
      verifiedByName: 'المحاسب - مازن',
      verifiedAt: '22 ديسمبر 12:05 م',
    },
    statusLogs: [
      {
        id: 'log-17-1',
        previousStatus: null,
        newStatus: 'confirmed',
        changedByName: 'سياف محمد',
        notes: 'طلب عبر واتساب مع خصم خاص للورشة (2,000 ر.ي).',
        createdAt: '22 ديسمبر 11:30 ص',
      },
      {
        id: 'log-17-2',
        previousStatus: 'processing',
        newStatus: 'ready_to_ship',
        changedByName: 'سياف محمد',
        notes: 'تم التغليف وتعيين المندوب مروان العنسي.',
        createdAt: '22 ديسمبر 01:00 م',
      },
    ],
  },
  {
    id: 'ORD-4816',
    orderNumber: '#ORD-4816',
    source: 'storefront',
    orderStatus: 'shipped',
    paymentStatus: 'paid',
    deliveryMethod: 'delivery',
    subtotalYer: 112000,
    deliveryFeeYer: 3500,
    discountAmountYer: 0,
    grandTotalYer: 115500,
    customerName: 'طارق يحيى الجوفي',
    customerPhone: '779012445',
    shippingGovernorate: 'أمانة العاصمة',
    shippingCity: 'صنعاء',
    shippingDistrict: 'مذبح',
    shippingAddressLine: 'شارع الستين الشمالي - أمام جولة مذبح',
    vehicleLabel: 'كيا سيراتو 2018',
    vehicleEngine: '1.6L بنزين',
    assignedDriverId: 'drv-1',
    placedAt: '21 ديسمبر 03:45 م',
    placedAtTimestamp: 1766321100000,
    items: [
      {
        id: 'oi-4816-1',
        productId: 'prod-10',
        productNameSnapshot: 'رديتر تبريد ألمنيوم - كيا سيراتو',
        skuSnapshot: 'RAD-KIA-014',
        partNumberSnapshot: '25310-A7000',
        conditionSnapshot: 'new_aftermarket',
        quantity: 1,
        unitPriceYer: 112000,
        lineTotalYer: 112000,
        warrantyDaysSnapshot: 180,
        shelfLocation: 'رف D-02',
        isFitmentVerified: true,
        fitmentNotes: 'أوتوماتيك - نفس قياس الوكالة.',
      },
    ],
    payment: {
      id: 'pay-4816',
      paymentMethod: 'mobile_wallet',
      paymentProvider: 'محفظة جوالي',
      paymentReference: 'JWL-7731290',
      amountYer: 115500,
      paymentStatus: 'verified',
      hasReceiptImage: true,
      submittedAt: '21 ديسمبر 03:52 م',
      verifiedByName: 'سياف محمد',
      verifiedAt: '21 ديسمبر 04:05 م',
    },
    statusLogs: [
      {
        id: 'log-16-1',
        previousStatus: 'ready_to_ship',
        newStatus: 'shipped',
        changedByName: 'علي حسن المقطري',
        notes: 'تم استلام الشحنة من المستودع وفي الطريق للعميل.',
        createdAt: '21 ديسمبر 05:20 م',
      },
    ],
  },
  {
    id: 'ORD-4815',
    orderNumber: '#ORD-4815',
    source: 'storefront',
    orderStatus: 'confirmed',
    paymentStatus: 'paid',
    deliveryMethod: 'pickup',
    subtotalYer: 68000,
    deliveryFeeYer: 0,
    discountAmountYer: 0,
    grandTotalYer: 68000,
    customerName: 'فهد عبد الرحمن الضالعي',
    customerPhone: '712445980',
    shippingGovernorate: 'أمانة العاصمة',
    shippingCity: 'صنعاء',
    shippingDistrict: 'استلام من المحل',
    shippingAddressLine: 'الفرع الرئيسي - شارع تعز',
    vehicleLabel: 'تويوتا كامري 2017',
    vehicleEngine: '2.5L 2AR-FE',
    assignedDriverId: null,
    placedAt: '21 ديسمبر 09:10 ص',
    placedAtTimestamp: 1766297400000,
    items: [
      {
        id: 'oi-4815-1',
        productId: 'prod-11',
        productNameSnapshot: 'مقص سفلي أمامي - تويوتا كامري',
        skuSnapshot: 'SUS-TY-214',
        partNumberSnapshot: '48068-06190',
        conditionSnapshot: 'new_original',
        quantity: 1,
        unitPriceYer: 68000,
        lineTotalYer: 68000,
        warrantyDaysSnapshot: 60,
        shelfLocation: 'رف A-08',
        isFitmentVerified: true,
        fitmentNotes: 'جهة اليمين - مطابق لموديل 2015-2017.',
      },
    ],
    payment: {
      id: 'pay-4815',
      paymentMethod: 'bank_transfer',
      paymentProvider: 'بنك سبأ الإسلامي',
      paymentReference: 'SBA-229104',
      amountYer: 68000,
      paymentStatus: 'verified',
      hasReceiptImage: true,
      submittedAt: '21 ديسمبر 09:20 ص',
      verifiedByName: 'المحاسب - مازن',
      verifiedAt: '21 ديسمبر 09:40 ص',
    },
    statusLogs: [
      {
        id: 'log-15-1',
        previousStatus: 'pending',
        newStatus: 'confirmed',
        changedByName: 'سياف محمد',
        notes: 'بانتظار حضور العميل للاستلام من الفرع الرئيسي.',
        createdAt: '21 ديسمبر 09:45 ص',
      },
    ],
  },
  {
    id: 'ORD-4814',
    orderNumber: '#ORD-4814',
    source: 'storefront',
    orderStatus: 'returned',
    paymentStatus: 'refunded',
    deliveryMethod: 'delivery',
    subtotalYer: 52000,
    deliveryFeeYer: 2500,
    discountAmountYer: 0,
    grandTotalYer: 54500,
    customerName: 'ماجد علي الفقيه',
    customerPhone: '770198223',
    shippingGovernorate: 'أمانة العاصمة',
    shippingCity: 'صنعاء',
    shippingDistrict: 'التحرير',
    shippingAddressLine: 'قرب جولة التحرير، عمارة النصر',
    vehicleLabel: 'كيا أوبتيما 2016',
    vehicleEngine: '2.4L Theta II',
    assignedDriverId: 'drv-2',
    placedAt: '19 ديسمبر 01:15 م',
    placedAtTimestamp: 1766139300000,
    items: [
      {
        id: 'oi-4814-1',
        productId: 'prod-4',
        productNameSnapshot: 'دينامو كهرباء 12V - كيا',
        skuSnapshot: 'ALT-KIA-202',
        partNumberSnapshot: '37300-2G600',
        conditionSnapshot: 'new_aftermarket',
        quantity: 1,
        unitPriceYer: 52000,
        lineTotalYer: 52000,
        warrantyDaysSnapshot: 90,
        shelfLocation: 'رف A-08',
        isFitmentVerified: false,
        fitmentNotes: 'تم الإرجاع لعدم الحاجة بعد تشخيص الكهربائي.',
      },
    ],
    payment: {
      id: 'pay-4814',
      paymentMethod: 'bank_transfer',
      paymentProvider: 'بنك الكريمي الإسلامي',
      paymentReference: 'KRM-551982',
      amountYer: 52000,
      paymentStatus: 'refunded',
      hasReceiptImage: true,
      submittedAt: '19 ديسمبر 01:20 م',
      verifiedByName: 'المحاسب - مازن',
      verifiedAt: '20 ديسمبر 11:30 ص',
    },
    statusLogs: [
      {
        id: 'log-14-1',
        previousStatus: 'delivered',
        newStatus: 'returned',
        changedByName: 'سياف محمد',
        notes: 'مرتجع سليم لم يُركّب، أُعيد للمخزون وتم رد قيمة القطعة (#RET-204).',
        createdAt: '20 ديسمبر 11:30 ص',
      },
    ],
  },
  {
    id: 'ORD-4813',
    orderNumber: '#ORD-4813',
    source: 'storefront',
    orderStatus: 'cancelled',
    paymentStatus: 'failed',
    deliveryMethod: 'delivery',
    subtotalYer: 46000,
    deliveryFeeYer: 3000,
    discountAmountYer: 0,
    grandTotalYer: 49000,
    customerName: 'نبيل حميد الشرعبي',
    customerPhone: '738990112',
    shippingGovernorate: 'أمانة العاصمة',
    shippingCity: 'صنعاء',
    shippingDistrict: 'الحصبة',
    shippingAddressLine: 'شارع التلفزيون - خلف السوق المركزي',
    vehicleLabel: 'هوندا سيفيك 2018',
    vehicleEngine: '1.5L Turbo',
    assignedDriverId: null,
    placedAt: '18 ديسمبر 06:00 م',
    placedAtTimestamp: 1766070000000,
    items: [
      {
        id: 'oi-4813-1',
        productId: 'prod-6',
        productNameSnapshot: 'مساعد صدمات أمامي - هوندا سيفيك',
        skuSnapshot: 'SHK-HD-301',
        partNumberSnapshot: '51610-TBA-A01',
        conditionSnapshot: 'new_aftermarket',
        quantity: 1,
        unitPriceYer: 46000,
        lineTotalYer: 46000,
        warrantyDaysSnapshot: 60,
        shelfLocation: 'رف D-02',
        isFitmentVerified: false,
        fitmentNotes: 'ملغى لعدم توفر الكمية عند الجرد.',
      },
    ],
    payment: {
      id: 'pay-4813',
      paymentMethod: 'cash_on_delivery',
      paymentProvider: '—',
      paymentReference: 'COD-4813',
      amountYer: 49000,
      paymentStatus: 'failed',
      hasReceiptImage: false,
      submittedAt: '18 ديسمبر 06:00 م',
    },
    statusLogs: [
      {
        id: 'log-13-1',
        previousStatus: 'pending',
        newStatus: 'cancelled',
        changedByName: 'سياف محمد',
        notes: 'تم إلغاء الطلب بناءً على رغبة العميل بعد نفاد القطعة.',
        createdAt: '18 ديسمبر 06:30 م',
      },
    ],
  },
];

// ==========================================
// 6. كتالوج نقطة البيع والعملاء (/dashboard/sales)
// ==========================================
export const POS_CATEGORIES = [
  'الكل',
  'نظام الفرامل',
  'الفلاتر والزيوت',
  'الكهرباء والإشعال',
  'نظام التبريد',
  'أجزاء المحرك',
  'التعليق والمساعدات',
];

export const POS_CATALOG_PRODUCTS: PosCatalogProduct[] = [
  {
    id: 'prod-1',
    partName: 'فحمات فرامل أمامية - تويوتا كورولا',
    oemNumber: '04465-02390',
    sku: 'BRK-TY-021',
    barcode: '6281004465023',
    category: 'نظام الفرامل',
    partBrand: 'Toyota Genuine',
    condition: 'new_original',
    priceYer: 48000,
    availableStock: 172,
    shelfLocation: 'رف A-12',
    warrantyDays: 30,
    compatibleVehicles: [{ brand: 'تويوتا', model: 'كورولا', yearFrom: 2014, yearTo: 2019 }],
  },
  {
    id: 'prod-2',
    partName: 'فلتر زيت أصلي - نيسان',
    oemNumber: '15208-65F0A',
    sku: 'OIL-NS-004',
    barcode: '6281001520865',
    category: 'الفلاتر والزيوت',
    partBrand: 'Nissan Genuine',
    condition: 'new_original',
    priceYer: 6500,
    availableStock: 40,
    shelfLocation: 'رف B-04',
    warrantyDays: 0,
    compatibleVehicles: [{ brand: 'نيسان', model: 'صني', yearFrom: 2013, yearTo: 2022 }],
  },
  {
    id: 'prod-3',
    partName: 'شمعات احتراق ليزر إيريديوم - هيونداي',
    oemNumber: '18846-11070',
    sku: 'SPK-HY-110',
    barcode: '6281001884611',
    category: 'الكهرباء والإشعال',
    partBrand: 'NGK / Mobis',
    condition: 'new_original',
    priceYer: 7000,
    availableStock: 10,
    shelfLocation: 'رف C-01',
    warrantyDays: 15,
    compatibleVehicles: [
      { brand: 'هيونداي', model: 'إلنترا', yearFrom: 2012, yearTo: 2020 },
      { brand: 'كيا', model: 'سيراتو', yearFrom: 2014, yearTo: 2020 },
    ],
  },
  {
    id: 'prod-4',
    partName: 'دينامو كهرباء 12V - كيا / هيونداي',
    oemNumber: '37300-2G600',
    sku: 'ALT-KIA-202',
    barcode: '6281003730026',
    category: 'الكهرباء والإشعال',
    partBrand: 'Valeo',
    condition: 'new_aftermarket',
    priceYer: 52000,
    availableStock: 28,
    shelfLocation: 'رف A-08',
    warrantyDays: 90,
    compatibleVehicles: [
      { brand: 'كيا', model: 'أوبتيما', yearFrom: 2014, yearTo: 2018 },
      { brand: 'هيونداي', model: 'سوناتا', yearFrom: 2013, yearTo: 2018 },
    ],
  },
  {
    id: 'prod-5',
    partName: 'فلتر هواء محرك - تويوتا هايلوكس',
    oemNumber: '17801-0C010',
    sku: 'AIR-TY-010',
    barcode: '6281001780101',
    category: 'الفلاتر والزيوت',
    partBrand: 'Toyota Genuine',
    condition: 'new_original',
    priceYer: 11000,
    availableStock: 90,
    shelfLocation: 'رف B-11',
    warrantyDays: 0,
    compatibleVehicles: [{ brand: 'تويوتا', model: 'هايلوكس', yearFrom: 2015, yearTo: 2023 }],
  },
  {
    id: 'prod-7',
    partName: 'طرمبة ماء محرك - تويوتا كورولا',
    oemNumber: '16100-39466',
    sku: 'WMP-TY-088',
    barcode: '6281001610039',
    category: 'نظام التبريد',
    partBrand: 'Aisin',
    condition: 'new_original',
    priceYer: 74000,
    availableStock: 3,
    shelfLocation: 'رف C-05',
    warrantyDays: 90,
    compatibleVehicles: [{ brand: 'تويوتا', model: 'كورولا', yearFrom: 2014, yearTo: 2020 }],
  },
  {
    id: 'prod-8',
    partName: 'سير مكينة أصلي - هيونداي إلنترا',
    oemNumber: '25212-2E020',
    sku: 'BLT-HY-045',
    barcode: '6281002521220',
    category: 'أجزاء المحرك',
    partBrand: 'Hyundai Mobis',
    condition: 'new_original',
    priceYer: 14500,
    availableStock: 3,
    shelfLocation: 'رف B-04',
    warrantyDays: 30,
    compatibleVehicles: [{ brand: 'هيونداي', model: 'إلنترا', yearFrom: 2014, yearTo: 2020 }],
  },
  {
    id: 'prod-10',
    partName: 'رديتر تبريد ألمنيوم - كيا سيراتو',
    oemNumber: '25310-A7000',
    sku: 'RAD-KIA-014',
    barcode: '6281002531070',
    category: 'نظام التبريد',
    partBrand: 'Denso / Koyorad',
    condition: 'new_aftermarket',
    priceYer: 112000,
    availableStock: 2,
    shelfLocation: 'رف D-02',
    warrantyDays: 180,
    compatibleVehicles: [{ brand: 'كيا', model: 'سيراتو', yearFrom: 2014, yearTo: 2019 }],
  },
  {
    id: 'prod-12',
    partName: 'كويل إشعال أصلي - هيونداي / كيا',
    oemNumber: '27300-2G000',
    sku: 'IGN-HY-091',
    barcode: '6281002730020',
    category: 'الكهرباء والإشعال',
    partBrand: 'Hyundai Mobis',
    condition: 'new_original',
    priceYer: 19500,
    availableStock: 4,
    shelfLocation: 'رف C-01',
    warrantyDays: 60,
    compatibleVehicles: [
      { brand: 'هيونداي', model: 'سوناتا', yearFrom: 2012, yearTo: 2019 },
      { brand: 'كيا', model: 'سيراتو', yearFrom: 2016, yearTo: 2021 },
    ],
  },
];

export const POS_CUSTOMERS_MOCK: PosCustomer[] = [
  {
    id: 'cust-walkin',
    name: 'عميل نقدي (مباشر)',
    phone: '—',
    city: 'صنعاء',
    savedVehicles: [],
  },
  {
    id: 'cust-1',
    name: 'أحمد صالح اليعري',
    phone: '775234891',
    city: 'صنعاء - حدة',
    savedVehicles: ['تويوتا كورولا 2018 (1.6L)', 'تويوتا هايلوكس 2020'],
  },
  {
    id: 'cust-2',
    name: 'ورشة النجم لصيانة السيارات',
    phone: '774300981',
    city: 'صنعاء - شميلة',
    savedVehicles: ['تويوتا هايلوكس 2020', 'هيونداي إلنترا 2016'],
  },
  {
    id: 'cust-3',
    name: 'سالم عوض باوزير',
    phone: '736119044',
    city: 'صنعاء - الستين',
    savedVehicles: ['نيسان صني 2017 (1.5L)'],
  },
];

// ==========================================
// 7. بيانات طلبات الإرجاع والضمان (/dashboard/returns)
// ==========================================
export const RETURNS_MOCK_DATA: ReturnRequestRecord[] = [
  {
    id: 'RET-204',
    returnNumber: '#RET-204',
    orderId: 'ORD-4814',
    orderNumber: '#ORD-4814',
    customerName: 'ماجد علي الفقيه',
    customerPhone: '770198223',
    partName: 'دينامو كهرباء 12V - كيا',
    oemNumber: '37300-2G600',
    vehicleLabel: 'كيا أوبتيما 2016',
    quantityRequested: 1,
    itemUnitPriceYer: 52000,
    reasonCategory: 'does_not_fit',
    customerDescription: 'الكهربائي أفاد أن العطل كان من البطارية فقط والقطعة بحالة المصنع ولم تفتح.',
    requestStatus: 'refunded',
    inspectionDecision: 'good_restock',
    resolutionAction: 'restock_refund',
    refundAmountYer: 52000,
    resolutionNotes: 'تم الفحص والتأكد من سلامة الكرتون والختم وأُعيدت للمخزون.',
    resolvedByName: 'سياف محمد',
    createdAt: '20 ديسمبر 09:30 ص',
    resolvedAt: '20 ديسمبر 11:30 ص',
  },
  {
    id: 'RET-205',
    returnNumber: '#RET-205',
    orderId: 'ORD-4820',
    orderNumber: '#ORD-4820',
    customerName: 'خالد محمد الشامي',
    customerPhone: '771650432',
    partName: 'سير مكينة أصلي - هيونداي إلنترا',
    oemNumber: '25212-2E020',
    vehicleLabel: 'هيونداي إلنترا 2016',
    quantityRequested: 1,
    itemUnitPriceYer: 14500,
    reasonCategory: 'wrong_part',
    customerDescription: 'طول السير مختلف قليلاً عن راكب على محرك السيارة (معدل مسبقاً).',
    requestStatus: 'pending_review',
    inspectionDecision: 'pending',
    resolutionAction: 'pending',
    refundAmountYer: 0,
    resolutionNotes: '',
    createdAt: 'اليوم 09:10 ص',
  },
  {
    id: 'RET-206',
    returnNumber: '#RET-206',
    orderId: 'ORD-4816',
    orderNumber: '#ORD-4816',
    customerName: 'طارق يحيى الجوفي',
    customerPhone: '779012445',
    partName: 'رديتر تبريد ألمنيوم - كيا سيراتو',
    oemNumber: '25310-A7000',
    vehicleLabel: 'كيا سيراتو 2018',
    quantityRequested: 1,
    itemUnitPriceYer: 112000,
    reasonCategory: 'damaged_in_delivery',
    customerDescription: 'يوجد انبعاج في الزاوية السفلية للرديتر عند استلامه من المندوب.',
    requestStatus: 'received',
    inspectionDecision: 'pending',
    resolutionAction: 'pending',
    refundAmountYer: 0,
    resolutionNotes: 'تم استلام القطعة من المندوب ويجري فحص الضغط والتسريب.',
    createdAt: 'أمس 05:40 م',
  },
  {
    id: 'RET-207',
    returnNumber: '#RET-207',
    orderId: 'ORD-4817',
    orderNumber: '#ORD-4817',
    customerName: 'ورشة النجم لصيانة السيارات',
    customerPhone: '774300981',
    partName: 'فلتر هواء محرك - تويوتا هايلوكس',
    oemNumber: '17801-0C010',
    vehicleLabel: 'تويوتا هايلوكس 2020',
    quantityRequested: 1,
    itemUnitPriceYer: 11000,
    reasonCategory: 'defective',
    customerDescription: 'إطار المطاط الجانبي مقطوع داخل الكرتون.',
    requestStatus: 'approved',
    inspectionDecision: 'damaged_writeoff',
    resolutionAction: 'writeoff_damage',
    refundAmountYer: 11000,
    resolutionNotes: 'عيب مصنعي مؤكد - سيتم الشطب من المخزون وإرسال بديل أو رد القيمة.',
    resolvedByName: 'سياف محمد',
    createdAt: '22 ديسمبر 04:00 م',
    resolvedAt: '22 ديسمبر 05:15 م',
  },
  {
    id: 'RET-208',
    returnNumber: '#RET-208',
    orderId: 'ORD-4818',
    orderNumber: '#ORD-4818',
    customerName: 'عصام عبد الله السماوي',
    customerPhone: '777812340',
    partName: 'كويل إشعال أصلي - هيونداي / كيا',
    oemNumber: '27300-2G000',
    vehicleLabel: 'كيا سيراتو 2019',
    quantityRequested: 1,
    itemUnitPriceYer: 19500,
    reasonCategory: 'other',
    customerDescription: 'القطعة رُكبت لمدة يومين وظهرت مشكلة احتراق خارجية في الظفيرة.',
    requestStatus: 'rejected',
    inspectionDecision: 'rejected',
    resolutionAction: 'reject_no_refund',
    refundAmountYer: 0,
    resolutionNotes: 'تلف ناتج عن التماس كهربائي بالسيارة وليس عيب مصنعي (خارج الضمان).',
    resolvedByName: 'سياف محمد',
    createdAt: '21 ديسمبر 03:20 م',
    resolvedAt: '22 ديسمبر 10:00 ص',
  },
];