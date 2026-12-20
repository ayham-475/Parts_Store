export type CartFlowStage = 'cart' | 'create_order';
export type DeliveryMethod = 'city_courier' | 'intercity_cargo' | 'store_pickup';
export type DeliveryWindowId = 'morning' | 'evening' | 'custom';

export type YemenPaymentChannel =
  | 'jawali'
  | 'onecash'
  | 'floosak'
  | 'mahfazati'
  | 'kuraimi_deposit'
  | 'cod'
  | 'workshop_credit';

export interface SavedLocationCoords {
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
  mapsUrl: string;
  capturedAt: string;
}

export interface OrderDraftDetails {
  deliveryMethod: DeliveryMethod;
  recipientName: string;
  /** يُستخدم تلقائياً لحسابات الورش لتحديد الفني/المحاسب المستلم */
  workshopReceiverName: string;
  needTaxInvoice: boolean;
  primaryPhone: string;
  backupPhone: string;
  governorateId: string;
  district: string;
  nearestLandmark: string;
  gpsOrWhatsappLocation: string;
  savedCoords: SavedLocationCoords | null;
  deliveryWindow: DeliveryWindowId;
  deliveryFromTime: string;
  deliveryToTime: string;
  cargoCompany: string;
  isDelegatePickup: boolean;
  delegateName: string;
  delegatePhone: string;
  notes: string;
}

export interface PaymentModalDraft {
  channel: YemenPaymentChannel;
  isSplitPayment: boolean;
  payNowAmountYer: number;
  walletPhone: string;
  walletPurchaseCode: string;
  walletPassword: string;
  bankReceiptNumber: string;
  bankSenderName: string;
  receiptPreviewUrl: string | null;
}

export const YEMEN_GOVERNORATES = [
  {
    id: 'sanaa',
    nameAr: 'أمانة العاصمة (صنعاء)',
    isMainHub: true,
    shippingFeeYer: 1500,
    eta: 'توصيل سريع خلال 2 - 4 ساعات',
    districts: [
      'حدة / السبعين',
      'شارع تعز / الصافية',
      'الستين / مذبح / شملان',
      'التحرير / وسط المدينة',
      'شعوب / الحصبة / الجراف',
      'معين / السنينة / عصر',
    ],
  },
  {
    id: 'aden',
    nameAr: 'عدن',
    isMainHub: true,
    shippingFeeYer: 3500,
    eta: 'توصيل خلال 24 - 48 ساعة',
    districts: ['كريتر', 'المنصورة', 'الشيخ عثمان', 'خور مكسر', 'المعلا'],
  },
  {
    id: 'taiz',
    nameAr: 'تعز',
    isMainHub: false,
    shippingFeeYer: 3000,
    eta: 'شحن خلال 24 - 48 ساعة عبر مكاتب النقل',
    districts: ['القاهرة', 'المظفر', 'صالة', 'الحوبان (مكاتب النقل)'],
  },
  {
    id: 'ibb',
    nameAr: 'إب',
    isMainHub: false,
    shippingFeeYer: 2500,
    eta: 'شحن خلال 24 ساعة',
    districts: ['الظهار', 'المشنة', 'جبلة', 'يريم', 'القاعدة'],
  },
  {
    id: 'hodeidah',
    nameAr: 'الحديدة',
    isMainHub: false,
    shippingFeeYer: 3000,
    eta: 'شحن خلال 24 - 48 ساعة',
    districts: ['الحوك', 'الميناء', 'الحالي', 'باجل'],
  },
  {
    id: 'hadramout',
    nameAr: 'حضرموت (المكلا / سيئون)',
    isMainHub: false,
    shippingFeeYer: 4500,
    eta: 'شحن خلال 48 - 72 ساعة',
    districts: ['المكلا', 'فوه', 'الشحر', 'سيئون', 'تريم'],
  },
  {
    id: 'dhamar',
    nameAr: 'ذمار',
    isMainHub: false,
    shippingFeeYer: 2000,
    eta: 'توصيل خلال 24 ساعة',
    districts: ['مدينة ذمار', 'معبر', 'عنس'],
  },
];

export const YEMEN_CARGO_OFFICES = [
  'اختيار مكتب النقل الأنسب تلقائياً',
  'الأولى للنقل السريع والطرود',
  'البراق للنقل والخدمات اللوجستية',
  'النور للنقل الجماعي والطرود',
  'الرويشان للنقل السريع',
  'البريد اليمني',
];

export const DELIVERY_PERIOD_PRESETS: Array<{
  id: DeliveryWindowId;
  title: string;
  defaultFrom: string;
  defaultTo: string;
}> = [
  {
    id: 'morning',
    title: 'الفترة الصباحية',
    defaultFrom: '09:00',
    defaultTo: '13:00',
  },
  {
    id: 'evening',
    title: 'الفترة المسائية',
    defaultFrom: '16:00',
    defaultTo: '21:00',
  },
];

export interface YemenProviderTileMeta {
  id: YemenPaymentChannel;
  shortName: string;
  fullName: string;
  subtitle: string;
  kind: 'wallet' | 'bank' | 'cod' | 'credit';
  supportsSplit: boolean;
  brandColor: string;
  softBg: string;
  borderColor: string;
  accountNo?: string;
  accountHolder?: string;
}

export const YEMEN_PAYMENT_PROVIDERS: YemenProviderTileMeta[] = [
  {
    id: 'jawali',
    shortName: 'جوالي',
    fullName: 'محفظة جوالي (Jawali)',
    subtitle: 'دفع إلكتروني فوري بكود الشراء',
    kind: 'wallet',
    supportsSplit: true,
    brandColor: '#EA580C',
    softBg: '#FFF7ED',
    borderColor: '#FB923C',
  },
  {
    id: 'onecash',
    shortName: 'ون كاش',
    fullName: 'محفظة ون كاش (OneCash)',
    subtitle: 'سداد فوري من محفظة ون كاش',
    kind: 'wallet',
    supportsSplit: true,
    brandColor: '#059669',
    softBg: '#ECFDF5',
    borderColor: '#34D399',
  },
  {
    id: 'floosak',
    shortName: 'فلوسك',
    fullName: 'محفظة فلوسك (Floosak)',
    subtitle: 'دفع سريع عبر محفظة فلوسك',
    kind: 'wallet',
    supportsSplit: true,
    brandColor: '#0284C7',
    softBg: '#F0F9FF',
    borderColor: '#38BDF8',
  },
  {
    id: 'mahfazati',
    shortName: 'محفظتي',
    fullName: 'محفظتي (بنك التضامن)',
    subtitle: 'الدفع المباشر عبر محفظتي',
    kind: 'wallet',
    supportsSplit: true,
    brandColor: '#0D9488',
    softBg: '#F0FDFA',
    borderColor: '#2DD4BF',
  },
  {
    id: 'kuraimi_deposit',
    shortName: 'الكريمي',
    fullName: 'بنك الكريمي (حاسب / إم فلوس)',
    subtitle: 'إيداع أو تحويل مباشر لحساب المنصة',
    kind: 'bank',
    supportsSplit: true,
    brandColor: '#7C3AED',
    softBg: '#F5F3FF',
    borderColor: '#A78BFA',
    accountNo: '3048912550',
    accountHolder: 'شركة غيار لقطع الغيار المحدودة',
  },
  {
    id: 'cod',
    shortName: 'عند الاستلام',
    fullName: 'الدفع نقداً عند الاستلام (COD)',
    subtitle: 'ادفع نقداً للمندوب بعد معاينة الطرد',
    kind: 'cod',
    supportsSplit: false,
    brandColor: '#334155',
    softBg: '#F8FAFC',
    borderColor: '#94A3B8',
  },
  {
    id: 'workshop_credit',
    shortName: 'آجل الورشة',
    fullName: 'الحساب الآجل للورش (B2B)',
    subtitle: 'خصم من السقف الائتماني المعتمد للورشة',
    kind: 'credit',
    supportsSplit: false,
    brandColor: '#0057FF',
    softBg: '#EFF6FF',
    borderColor: '#60A5FA',
  },
];


export interface CheckoutBuyerContext {
  userId: string | number | null;
  fullName: string;
  phone: string;
  isWorkshop: boolean;
  workshopId: string | number | null;
  workshopName: string | null;
  cartType: 'standard' | 'express_checkout';
}

export interface CheckoutLineItemSummary {
  cartItemId: string;
  inventoryId: string | number | null;
  storeId: string;
  storeName: string;
  partName: string;
  oemNumber: string;
  quantity: number;
  unitPriceYer: number;
  lineTotalYer: number;
  isFitmentVerified: boolean;
}

export interface CheckoutFinancialTotals {
  selectedUnitsCount: number;
  storesCount: number;
  subTotalYer: number;
  b2bSavingsYer: number;
  shippingFeeYer: number;
  vatAmountYer: number;
  grandTotalYer: number;
}

export interface UnifiedCheckoutPayload {
  meta: {
    submittedAt: string;
    cartType: 'standard' | 'express_checkout';
    buyerMode: 'b2c' | 'b2b';
    checkoutType: 'instant' | 'rfq_award';
  };
  buyer: {
    userId: string | number | null;
    fullName: string;
    phone: string;
    isWorkshop: boolean;
    workshopId: string | number | null;
    workshopName: string | null;
  };
  delivery: {
    method: DeliveryMethod;
    recipientName: string;
    workshopReceiverName: string | null;
    needTaxInvoice: boolean;
    primaryPhone: string;
    backupPhone: string | null;
    governorateId: string;
    governorateName: string;
    district: string;
    nearestLandmark: string;
    gpsLocationLink: string | null;
    coordinates: SavedLocationCoords | null;
    deliveryWindow: {
      period: DeliveryWindowId;
      fromTime: string;
      toTime: string;
    };
    cargoCompany: string | null;
    delegate: {
      enabled: boolean;
      name: string | null;
      phone: string | null;
    };
    notes: string | null;
  };
  payment: {
    channel: YemenPaymentChannel;
    channelTitle: string;
    isSplitPayment: boolean;
    payNowAmountYer: number;
    remainingAmountYer: number;
    walletPhone: string | null;
    walletPurchaseCode: string | null;
    walletAuthPin: string | null;
    bankReceiptNumber: string | null;
    bankSenderName: string | null;
    receiptImageUrl: string | null;
  };
  financialSummary: CheckoutFinancialTotals;
  items: CheckoutLineItemSummary[];
}