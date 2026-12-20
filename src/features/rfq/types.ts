export type RequestedPartCondition =
  | 'new_original'
  | 'new_aftermarket'
  | 'used_salvage'
  | 'any';

export type RfqUrgencyLevel = 'normal' | 'urgent';

export type RfqImageType = 'damaged_part' | 'vin_plate' | 'part_number';

export type VehicleRegionSpec = 'gcc' | 'american' | 'korean' | 'european' | 'other';
export type VehicleTransmission = 'automatic' | 'manual';

export interface SavedVehicleItem {
  id: string | number;
  vehicle_config_id: string | number | null;
  title: string;
  vin_number: string;
  nickname?: string | null;
}

export interface RfqPartDraftItem {
  id: string;
  partName: string;
  categoryId: number;
  partNumber: string;
  quantity: number;
  condition: RequestedPartCondition;
  notes: string;
}

export interface RfqPhotoDraft {
  id: string;
  name: string;
  imageType: RfqImageType;
  dataUrl: string;
}

export interface BroadcastRfqPayload {
  userId: string | number;
  workshopId: string | number | null;
  vehicleConfigId: string | number | null;
  vehicleSummaryText: string;
  vinNumber: string;
  cityId: number;
  deliveryDistrict: string;
  urgencyLevel: RfqUrgencyLevel;
  allowPartialQuotes: boolean;
  notes: string;
  items: RfqPartDraftItem[];
  photos: RfqPhotoDraft[];
}

export interface BroadcastRfqResult {
  id: string | number;
  request_code: string;
  expires_at: string;
  items_count: number;
  images_count: number;
}

export const YEMEN_RFQ_CITIES = [
  {
    id: 1,
    name: 'أمانة العاصمة (صنعاء)',
    districts: [
      'حدة / السبعين',
      'الستين الشمالي',
      'شارع تعز / الصافية',
      'مذبح / عصر',
      'شعوب / التحرير',
      'شميلة / دار سلم',
    ],
  },
  {
    id: 2,
    name: 'عدن',
    districts: ['المنصورة', 'الشيخ عثمان', 'خور مكسر', 'كريتر', 'إنماء', 'المعلا'],
  },
  {
    id: 3,
    name: 'تعز',
    districts: ['شارع جمال', 'الحوبان', 'المسبح', 'عصيفرة', 'التحرير'],
  },
  {
    id: 4,
    name: 'حضرموت',
    districts: ['المكلا - فوة', 'الديس', 'سيئون', 'الشحر', 'تريم'],
  },
  {
    id: 5,
    name: 'إب',
    districts: ['شارع تعز', 'العدين', 'المشنة', 'جبلة', 'الظهار'],
  },
  {
    id: 6,
    name: 'الحديدة',
    districts: ['شارع صنعاء', 'الحالي', 'الحوك', 'الميناء'],
  },
  {
    id: 7,
    name: 'ذمار',
    districts: ['وسط المدينة', 'الشارع العام', 'الخط الدائري'],
  },
  {
    id: 8,
    name: 'مأرب',
    districts: ['مدينة مأرب', 'المجمع', 'الروضة'],
  },
] as const;

export const RFQ_PART_CATEGORIES = [
  { id: 1, name: 'الهيكل والبودي (صدامات / أبواب / رفارف)' },
  { id: 2, name: 'الكهرباء والإضاءة (شمعات / حساسات / دينمو)' },
  { id: 3, name: 'المحرك وملحقاته (طرمبات / سيور / فلاتر)' },
  { id: 4, name: 'الفرامل ونظام التعليق (فحمات / مساعدات / مقصات)' },
  { id: 5, name: 'التكييف والتبريد (رديتر / كمبروسر / مراوح)' },
  { id: 6, name: 'الجير ونقل الحركة (عكوس / كلتش / دفرنس)' },
  { id: 7, name: 'الداخلية والزجاج والمرايا' },
  { id: 8, name: 'أخرى / قطع ميكانيكية عامة' },
] as const;

export const VEHICLE_BRANDS_MODELS: Record<string, string[]> = {
  'تويوتا (Toyota)': ['كورولا', 'كامري', 'هايلكس', 'لاندكروزر', 'برادو', 'راف فور', 'يارس', 'فورتشنر', 'أفالون', 'شاص'],
  'هيونداي (Hyundai)': ['إلنترا', 'سوناتا', 'سنتافي', 'توسان', 'أكسنت', 'أزيرا', 'كريتا', 'H1'],
  'كيا (Kia)': ['سيراتو', 'أوبتيما / K5', 'سبورتاج', 'سورينتو', 'ريو', 'كارنفال', 'سيلتوس'],
  'نيسان (Nissan)': ['صني', 'باترول', 'باثفايندر', 'ألتيما', 'إكس تريل', 'نافارا', 'سنترا'],
  'سوزوكي (Suzuki)': ['سويفت', 'فيتارا', 'جيمني', 'ألتو', 'ديزاير', 'بالينو'],
  'لكزس (Lexus)': ['ES', 'LX570', 'RX', 'GS', 'IS', 'GX'],
  'ميتسوبيشي (Mitsubishi)': ['باجيرو', 'لانسر', 'L200', 'أوتلاندر', 'مونتيرو'],
  'فورد (Ford)': ['توروس', 'إكسبلورر', 'إيدج', 'إكسبديشن', 'F-150', 'فيوجن'],
  'شيفروليه (Chevrolet)': ['تاهو', 'ماليبو', 'كروز', 'سوبربان', 'سيلفرادو', 'كابتيفا'],
  'مرسيدس / BMW / أخرى': ['فئة C', 'فئة E', 'فئة S', 'الفئة الثالثة', 'الفئة الخامسة', 'موديل آخر'],
};

export const CONDITION_OPTIONS: Array<{
  id: RequestedPartCondition;
  label: string;
  shortDesc: string;
}> = [
  { id: 'new_original', label: 'جديد أصلي (وكالة / OEM)', shortDesc: 'أعلى جودة مع ضمان المتجر' },
  { id: 'new_aftermarket', label: 'بديل تجاري ممتاز', shortDesc: 'سعر اقتصادي ومطابق للمواصفات' },
  { id: 'used_salvage', label: 'تشليح / مستعمل نظيف', shortDesc: 'يُلزم التاجر بإرفاق صور فعلية' },
  { id: 'any', label: 'الكل (جديد وتشليح)', shortDesc: 'استقبال كل الخيارات المتوفرة' },
];

export const IMAGE_TYPE_LABELS: Record<RfqImageType, string> = {
  damaged_part: 'صورة القطعة',
  vin_plate: 'استمارة / رقم الهيكل',
  part_number: 'رقم القطعة المطبوع',
};

export const REGION_SPEC_LABELS: Record<VehicleRegionSpec, string> = {
  gcc: 'خليجي',
  american: 'وارد أمريكي',
  korean: 'وارد كوري',
  european: 'أوروبي',
  other: 'غير محدد',
};

export const TRANSMISSION_LABELS: Record<VehicleTransmission, string> = {
  automatic: 'أوتوماتيك',
  manual: 'عادي',
};