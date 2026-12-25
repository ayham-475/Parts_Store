import type {
  AddProductFormState,
  AddProductReferenceData,
  PartCondition,
  PartNumberType,
  QualityGrade,
} from './types';

export const MAX_PRODUCT_IMAGES = 8;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const PART_CONDITION_OPTIONS: { value: PartCondition; label: string }[] = [
  { value: 'new_original', label: 'أصلي جديد' },
  { value: 'new_aftermarket', label: 'تجاري / بديل' },
  { value: 'used', label: 'مستعمل' },
  { value: 'refurbished', label: 'مجدّد' },
];

export const QUALITY_GRADE_OPTIONS: { value: QualityGrade; label: string }[] = [
  { value: 'genuine', label: 'أصلي وكالة (Genuine)' },
  { value: 'oem', label: 'جودة ممتازة (OEM)' },
  { value: 'premium_aftermarket', label: 'تجاري معتمد' },
  { value: 'standard_aftermarket', label: 'تجاري قياسي' },
  { value: 'economy', label: 'اقتصادي' },
];

export const PART_NUMBER_TYPE_OPTIONS: { value: PartNumberType; label: string }[] = [
  { value: 'oem', label: 'أصلي (OEM)' },
  { value: 'aftermarket', label: 'بديل تجاري' },
  { value: 'cross_reference', label: 'رقم مرجعي بديل' },
];

export const EMPTY_ADD_PRODUCT_FORM: AddProductFormState = {
  master_part_mode: 'existing',
  selected_master_part_id: '',
  selected_part_number_id: '',
  new_master_part: {
    category_id: '',
    name_ar: '',
    name_en: '',
    description: '',
    is_universal: false,
    part_number: '',
    number_type: 'oem',
    technical_specs: [],
    compatibilities: [],
  },

  part_brand_id: '',
  sku: '',
  product_name_ar: '',
  product_name_en: '',
  product_description: '',
  part_condition: 'new_original',
  quality_grade: 'genuine',
  origin_country: '',
  warranty_days: 30,

  price_yer: '',
  compare_at_price_yer: '',
  quantity_on_hand: '0',
  low_stock_threshold: '5',
  shelf_location: '',
  initial_movement_type: 'purchase_receipt',
  initial_movement_note: '',

  images: [],
  is_active: true,
  channels: {
    online_store: true,
    pos: true,
  },
};

export const FALLBACK_REFERENCE_DATA: AddProductReferenceData = {
  categories: [
    { id: 1, name_ar: 'نظام الفرامل', name_en: 'Brake System' },
    { id: 2, name_ar: 'الفلاتر والزيوت', name_en: 'Filters & Oils' },
    { id: 3, name_ar: 'الكهرباء والإشعال', name_en: 'Electrical & Ignition' },
    { id: 4, name_ar: 'نظام التبريد', name_en: 'Cooling System' },
    { id: 5, name_ar: 'التعليق والمساعدات', name_en: 'Suspension & Shocks' },
    { id: 6, name_ar: 'أجزاء المحرك', name_en: 'Engine Parts' },
  ],
  partBrands: [
    { id: 1, name_ar: 'تويوتا أصلي وكالة', name_en: 'Toyota Genuine', country_of_origin: 'اليابان (Japan)' },
    { id: 2, name_ar: 'دينسو', name_en: 'Denso', country_of_origin: 'اليابان (Japan)' },
    { id: 3, name_ar: 'موبس هيونداي / كيا', name_en: 'Hyundai Mobis', country_of_origin: 'كوريا الجنوبية (South Korea)' },
    { id: 4, name_ar: 'بوش', name_en: 'Bosch', country_of_origin: 'ألمانيا (Germany)' },
    { id: 5, name_ar: 'كايابا', name_en: 'KYB', country_of_origin: 'اليابان (Japan)' },
    { id: 6, name_ar: 'نيسان أصلي', name_en: 'Nissan Genuine', country_of_origin: 'اليابان (Japan)' },
  ],
  masterParts: [
    {
      id: 101,
      category_id: 1,
      category_name_ar: 'نظام الفرامل',
      name_ar: 'فحمات فرامل أمامية - تويوتا كورولا / كامري',
      name_en: 'Front Brake Pads - Toyota Camry / Corolla',
      sku_prefix: 'BRK-CAM18',
      is_universal: false,
      part_numbers: [
        {
          id: 501,
          part_number: '04465-02390',
          normalized_number: '0446502390',
          number_type: 'oem',
          is_primary: true,
        },
        {
          id: 502,
          part_number: '04465-33480',
          normalized_number: '0446533480',
          number_type: 'cross_reference',
          is_primary: false,
        },
      ],
      compatible_summary: [
        'تويوتا كامري XV70 (2018-2023) - محرك 2AR-FE 2.5L',
        'تويوتا كورولا E170 (2014-2020) - محرك 1.6L',
      ],
    },
    {
      id: 102,
      category_id: 2,
      category_name_ar: 'الفلاتر والزيوت',
      name_ar: 'فلتر زيت محرك أصلي - نيسان صني',
      name_en: 'Genuine Engine Oil Filter - Nissan Sunny',
      sku_prefix: 'OIL-NS04',
      is_universal: false,
      part_numbers: [
        {
          id: 503,
          part_number: '15208-65F0A',
          normalized_number: '1520865F0A',
          number_type: 'oem',
          is_primary: true,
        },
      ],
      compatible_summary: ['نيسان صني N17 (2012-2020) - محرك 1.5L'],
    },
    {
      id: 103,
      category_id: 3,
      category_name_ar: 'الكهرباء والإشعال',
      name_ar: 'شمعات احتراق ليزر إيريديوم - هيونداي إلنترا',
      name_en: 'Laser Iridium Spark Plugs - Hyundai Elantra',
      sku_prefix: 'SPK-HY11',
      is_universal: false,
      part_numbers: [
        {
          id: 504,
          part_number: '18846-11070',
          normalized_number: '1884611070',
          number_type: 'oem',
          is_primary: true,
        },
      ],
      compatible_summary: ['هيونداي إلنترا AD (2016-2020) - محرك 1.6L'],
    },
  ],
  vehicleBrands: [
    { id: 1, name_ar: 'تويوتا', name_en: 'Toyota' },
    { id: 2, name_ar: 'هيونداي', name_en: 'Hyundai' },
    { id: 3, name_ar: 'نيسان', name_en: 'Nissan' },
  ],
  vehicleModels: [
    { id: 101, brand_id: 1, name_ar: 'كامري', name_en: 'Camry' },
    { id: 102, brand_id: 1, name_ar: 'كورولا', name_en: 'Corolla' },
    { id: 103, brand_id: 1, name_ar: 'هايلوكس', name_en: 'Hilux' },
    { id: 201, brand_id: 2, name_ar: 'إلنترا', name_en: 'Elantra' },
    { id: 301, brand_id: 3, name_ar: 'صني', name_en: 'Sunny' },
  ],
  vehicleGenerations: [
    { id: 1001, model_id: 101, generation_code: 'XV70', year_from: 2018, year_to: 2023 },
    { id: 1002, model_id: 101, generation_code: 'XV50', year_from: 2012, year_to: 2017 },
    { id: 1003, model_id: 102, generation_code: 'E170', year_from: 2014, year_to: 2020 },
    { id: 1004, model_id: 103, generation_code: 'AN120/AN130', year_from: 2016, year_to: 2024 },
    { id: 2001, model_id: 201, generation_code: 'AD', year_from: 2016, year_to: 2020 },
    { id: 3001, model_id: 301, generation_code: 'N17', year_from: 2012, year_to: 2020 },
  ],
  vehicleEngines: [
    { id: 501, generation_id: 1001, engine_code: '2AR-FE', engine_name: 'محرك 2AR-FE 2.5L' },
    { id: 502, generation_id: 1001, engine_code: 'A25A-FXS', engine_name: 'محرك هايبرد 2.5L' },
    { id: 503, generation_id: 1002, engine_code: '2AR-FE', engine_name: 'محرك 2AR-FE 2.5L' },
    { id: 504, generation_id: 1003, engine_code: '1ZR-FE', engine_name: 'محرك 1.6L' },
    { id: 505, generation_id: 1003, engine_code: '2ZR-FE', engine_name: 'محرك 1.8L' },
    { id: 506, generation_id: 1004, engine_code: '2TR-FE', engine_name: 'محرك بنزين 2.7L' },
    { id: 507, generation_id: 1004, engine_code: '2GD-FTV', engine_name: 'محرك ديزل 2.4L' },
    { id: 601, generation_id: 2001, engine_code: 'G4FG', engine_name: 'محرك 1.6L' },
    { id: 602, generation_id: 2001, engine_code: 'G4NA', engine_name: 'محرك 2.0L' },
    { id: 701, generation_id: 3001, engine_code: 'HR15DE', engine_name: 'محرك 1.5L' },
  ],
};