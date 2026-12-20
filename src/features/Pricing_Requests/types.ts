export type RfqRequestStatus =
  | 'routing'
  | 'quotes_received'
  | 'partially_awarded'
  | 'awarded'
  | 'expired'
  | 'cancelled';

export type SellerQuoteStatus =
  | 'submitted'
  | 'partially_awarded'
  | 'awarded'
  | 'rejected'
  | 'expired';

export type QuoteQualityGrade =
  | 'OES_Genuine'
  | 'OEM'
  | 'Premium_Aftermarket'
  | 'Standard_Aftermarket';

export type QuotePartCondition = 'new' | 'used_salvage' | 'remanufactured';

export type QuoteDeliveryMethod =
  | 'city_courier'
  | 'intercity_cargo'
  | 'store_pickup';

export type QuoteImageType = 'actual_part' | 'part_label' | 'packaging';

export interface PartRequestRecord {
  id: string | number;
  request_code: string;
  user_id: string | number;
  workshop_id: string | number | null;
  vehicle_config_id: string | number | null;
  vehicle_summary_text: string | null;
  vin_number: string | null;
  city_id: number | null;
  delivery_district: string | null;
  urgency_level: 'normal' | 'urgent';
  allow_partial_quotes: boolean;
  notes: string | null;
  status: RfqRequestStatus;
  expires_at: string;
  created_at: string;
  updated_at?: string;
}

export interface PartRequestItemRecord {
  id: string | number;
  request_id: string | number;
  category_id: string | number | null;
  master_part_id: string | number | null;
  requested_part_name: string;
  requested_part_number: string | null;
  requested_qty: number;
  requested_condition: string;
  customer_notes: string | null;
  is_fulfilled: boolean;
  awarded_quote_item_id: string | number | null;
}

export interface PartRequestImageRecord {
  id: string | number;
  request_id: string | number;
  request_item_id: string | number | null;
  image_type: string;
  image_url: string;
  created_at: string;
}

export interface SellerQuoteRecord {
  id: string | number;
  quote_number: string;
  request_id: string | number;
  store_id: string | number;
  is_complete_quote: boolean;
  allow_partial_acceptance: boolean;
  total_offered_price_yer: number;
  delivery_method: QuoteDeliveryMethod;
  delivery_fee_yer: number;
  delivery_time_hours: number;
  store_notes: string | null;
  status: SellerQuoteStatus;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface SellerQuoteItemRecord {
  id: string | number;
  quote_id: string | number;
  request_item_id: string | number;
  inventory_id: string | number | null;
  master_part_id: string | number | null;
  part_manufacturer_id: string | number | null;
  offered_part_name: string;
  oem_number: string | null;
  offered_qty: number;
  unit_price_yer: number;
  quality_grade: QuoteQualityGrade;
  part_condition: QuotePartCondition;
  warranty_days: number;
  preparation_time_hours: number;
  seller_notes: string | null;
  status: 'offered' | 'awarded' | 'rejected';
}

export interface SellerQuoteImageRecord {
  id: string | number;
  quote_item_id: string | number;
  image_type: QuoteImageType;
  image_url: string;
  created_at: string;
}

export interface EnrichedSellerQuoteItem extends SellerQuoteItemRecord {
  images: SellerQuoteImageRecord[];
}

export interface EnrichedSellerQuote extends SellerQuoteRecord {
  items: EnrichedSellerQuoteItem[];
}

export interface SellerIncomingRfq {
  request: PartRequestRecord;
  items: PartRequestItemRecord[];
  images: PartRequestImageRecord[];
  myQuote: EnrichedSellerQuote | null;
  totalQuotesCount: number;
  isExpired: boolean;
  isWorkshopRequest: boolean;
}

export interface SellerInventorySuggestion {
  id: string | number;
  nameAr: string;
  oemNumber: string;
  sellingPriceYer: number;
  b2bPriceYer: number | null;
  availableQty: number;
  condition: QuotePartCondition;
  qualityGrade: QuoteQualityGrade;
  warrantyDays: number;
  prepHours: number;
}

export interface QuoteItemDraftPhoto {
  id: string;
  name: string;
  imageType: QuoteImageType;
  dataUrl: string;
}

export interface QuoteItemDraft {
  requestItemId: string | number;
  included: boolean;
  inventoryId: string | number | null;
  masterPartId: string | number | null;
  offeredPartName: string;
  oemNumber: string;
  offeredQty: number;
  unitPriceYer: string;
  qualityGrade: QuoteQualityGrade;
  partCondition: QuotePartCondition;
  warrantyDays: number;
  prepHours: number;
  sellerNotes: string;
  photos: QuoteItemDraftPhoto[];
}

export interface SubmitSellerQuoteInput {
  requestId: string | number;
  storeId: string | number;
  totalRequestedItemsCount: number;
  allowPartialAcceptance: boolean;
  deliveryMethod: QuoteDeliveryMethod;
  deliveryFeeYer: number;
  deliveryTimeHours: number;
  validityHours: number;
  storeNotes: string;
  items: Array<{
    requestItemId: string | number;
    inventoryId: string | number | null;
    masterPartId: string | number | null;
    offeredPartName: string;
    oemNumber: string | null;
    offeredQty: number;
    unitPriceYer: number;
    qualityGrade: QuoteQualityGrade;
    partCondition: QuotePartCondition;
    warrantyDays: number;
    prepHours: number;
    sellerNotes: string | null;
    photos: QuoteItemDraftPhoto[];
  }>;
}

export const CITY_NAMES_MAP: Record<number, string> = {
  1: 'أمانة العاصمة (صنعاء)',
  2: 'عدن',
  3: 'تعز',
  4: 'حضرموت',
  5: 'إب',
  6: 'الحديدة',
  7: 'ذمار',
  8: 'مأرب',
};

export const REQUESTED_CONDITION_LABELS: Record<string, string> = {
  new_original: 'جديد أصلي (وكالة / OEM)',
  new_aftermarket: 'بديل تجاري ممتاز',
  used_salvage: 'تشليح / مستعمل نظيف',
  any: 'أي حالة متوفرة',
};

export const QUALITY_GRADE_OPTIONS: Array<{
  value: QuoteQualityGrade;
  label: string;
}> = [
  { value: 'OES_Genuine', label: 'أصلي وكالة (OES Genuine)' },
  { value: 'OEM', label: 'أصلي مصنع مغذّي (OEM)' },
  { value: 'Premium_Aftermarket', label: 'بديل ممتاز درجة أولى' },
  { value: 'Standard_Aftermarket', label: 'تجاري اقتصادي' },
];

export const PART_CONDITION_OPTIONS: Array<{
  value: QuotePartCondition;
  label: string;
}> = [
  { value: 'new', label: 'جديد' },
  { value: 'used_salvage', label: 'تشليح نظيف (يتطلب صورتين)' },
  { value: 'remanufactured', label: 'مجدد مصنعياً (يتطلب صورتين)' },
];

export const DELIVERY_METHOD_OPTIONS: Array<{
  value: QuoteDeliveryMethod;
  label: string;
}> = [
  { value: 'city_courier', label: 'مندوب داخل المدينة' },
  { value: 'intercity_cargo', label: 'شحن لمحافظة أخرى' },
  { value: 'store_pickup', label: 'استلام مباشر من المتجر' },
];

export const IMAGE_TYPE_AR: Record<string, string> = {
  damaged_part: 'صورة القطعة',
  vin_plate: 'استمارة / هيكل',
  part_number: 'رقم القطعة',
  actual_part: 'صورة القطعة الفعلية',
  part_label: 'ملصق الرقم',
  packaging: 'التغليف / الكرتون',
};

export const CATEGORY_NAMES_MAP: Record<number, string> = {
  1: 'الهيكل والبودي',
  2: 'الكهرباء والإضاءة',
  3: 'المحرك وملحقاته',
  4: 'الفرامل والتعليق',
  5: 'التكييف والتبريد',
  6: 'الجير ونقل الحركة',
  7: 'الداخلية والزجاج',
  8: 'قطع عامة',
};