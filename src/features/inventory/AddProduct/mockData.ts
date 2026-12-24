import type {
  MasterPartRecord,
  PartBrandOption,
  PartCategoryOption,
  VehicleBrandOption,
} from './types';

export const PART_CATEGORIES: PartCategoryOption[] = [
  { id: 1, name_ar: 'نظام الفرامل', name_en: 'Brake System' },
  { id: 2, name_ar: 'الفلاتر والزيوت', name_en: 'Filters & Oils' },
  { id: 3, name_ar: 'الكهرباء والإشعال', name_en: 'Electrical & Ignition' },
  { id: 4, name_ar: 'نظام التبريد', name_en: 'Cooling System' },
  { id: 5, name_ar: 'التعليق والمساعدات', name_en: 'Suspension & Shocks' },
  { id: 6, name_ar: 'أجزاء المحرك', name_en: 'Engine Parts' },
];

export const PART_BRANDS: PartBrandOption[] = [
  { id: 1, name_ar: 'تويوتا أصلي وكالة', name_en: 'Toyota Genuine', country_of_origin: 'اليابان (Japan)' },
  { id: 2, name_ar: 'دينسو', name_en: 'Denso', country_of_origin: 'اليابان (Japan)' },
  { id: 3, name_ar: 'موبس هيونداي / كيا', name_en: 'Hyundai Mobis', country_of_origin: 'كوريا الجنوبية (South Korea)' },
  { id: 4, name_ar: 'بوش', name_en: 'Bosch', country_of_origin: 'ألمانيا (Germany)' },
  { id: 5, name_ar: 'كايابا', name_en: 'KYB', country_of_origin: 'اليابان (Japan)' },
  { id: 6, name_ar: 'نيسان أصلي', name_en: 'Nissan Genuine', country_of_origin: 'اليابان (Japan)' },
];

export const VEHICLE_HIERARCHY: VehicleBrandOption[] = [
  {
    id: 1,
    name_ar: 'تويوتا',
    name_en: 'Toyota',
    models: [
      {
        id: 101,
        name_ar: 'كامري',
        name_en: 'Camry',
        generations: [
          {
            id: 1001,
            generation_name: 'XV70 (2018 - 2023)',
            year_from: 2018,
            year_to: 2023,
            engines: [
              { id: 501, engine_code: '2AR-FE', engine_name: 'محرك 2AR-FE 2.5L' },
              { id: 502, engine_code: 'A25A-FXS', engine_name: 'محرك هايبرد 2.5L' },
            ],
          },
          {
            id: 1002,
            generation_name: 'XV50 (2012 - 2017)',
            year_from: 2012,
            year_to: 2017,
            engines: [
              { id: 503, engine_code: '2AR-FE', engine_name: 'محرك 2AR-FE 2.5L' },
            ],
          },
        ],
      },
      {
        id: 102,
        name_ar: 'كورولا',
        name_en: 'Corolla',
        generations: [
          {
            id: 1003,
            generation_name: 'E170 (2014 - 2020)',
            year_from: 2014,
            year_to: 2020,
            engines: [
              { id: 504, engine_code: '1ZR-FE', engine_name: 'محرك 1.6L' },
              { id: 505, engine_code: '2ZR-FE', engine_name: 'محرك 1.8L' },
            ],
          },
        ],
      },
      {
        id: 103,
        name_ar: 'هايلوكس',
        name_en: 'Hilux',
        generations: [
          {
            id: 1004,
            generation_name: 'AN120/AN130 (2016 - 2024)',
            year_from: 2016,
            year_to: 2024,
            engines: [
              { id: 506, engine_code: '2TR-FE', engine_name: 'محرك بنزين 2.7L' },
              { id: 507, engine_code: '2GD-FTV', engine_name: 'محرك ديزل 2.4L' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 2,
    name_ar: 'هيونداي',
    name_en: 'Hyundai',
    models: [
      {
        id: 201,
        name_ar: 'إلنترا',
        name_en: 'Elantra',
        generations: [
          {
            id: 2001,
            generation_name: 'AD (2016 - 2020)',
            year_from: 2016,
            year_to: 2020,
            engines: [
              { id: 601, engine_code: 'G4FG', engine_name: 'محرك 1.6L' },
              { id: 602, engine_code: 'G4NA', engine_name: 'محرك 2.0L' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 3,
    name_ar: 'نيسان',
    name_en: 'Nissan',
    models: [
      {
        id: 301,
        name_ar: 'صني',
        name_en: 'Sunny',
        generations: [
          {
            id: 3001,
            generation_name: 'N17 (2012 - 2020)',
            year_from: 2012,
            year_to: 2020,
            engines: [
              { id: 701, engine_code: 'HR15DE', engine_name: 'محرك 1.5L' },
            ],
          },
        ],
      },
    ],
  },
];

export const EXISTING_MASTER_PARTS: MasterPartRecord[] = [
  {
    id: 101,
    category_id: 1,
    category_name: 'نظام الفرامل',
    name_ar: 'فحمات فرامل أمامية - تويوتا كورولا / كامري',
    name_en: 'Front Brake Pads - Toyota Camry / Corolla',
    sku_prefix: 'BRK-CAM18',
    is_universal: false,
    part_numbers: [
      {
        id: 'pn-101-1',
        part_number: '04465-02390',
        normalized_number: '0446502390',
        number_type: 'oem',
      },
      {
        id: 'pn-101-2',
        part_number: '04465-33480',
        normalized_number: '0446533480',
        number_type: 'cross_reference',
      },
    ],
    compatibilities: [
      {
        id: 'comp-1',
        brand_id: 1,
        brand_name: 'تويوتا',
        model_id: 101,
        model_name: 'كامري',
        generation_id: 1001,
        generation_name: 'XV70',
        engine_id: 501,
        engine_label: 'محرك 2AR-FE 2.5L',
        year_from: 2018,
        year_to: 2023,
      },
      {
        id: 'comp-2',
        brand_id: 1,
        brand_name: 'تويوتا',
        model_id: 102,
        model_name: 'كورولا',
        generation_id: 1003,
        generation_name: 'E170',
        engine_id: 504,
        engine_label: 'محرك 1.6L',
        year_from: 2014,
        year_to: 2020,
      },
    ],
  },
  {
    id: 102,
    category_id: 2,
    category_name: 'الفلاتر والزيوت',
    name_ar: 'فلتر زيت محرك أصلي - نيسان صني',
    name_en: 'Genuine Engine Oil Filter - Nissan Sunny',
    sku_prefix: 'OIL-NS04',
    is_universal: false,
    part_numbers: [
      {
        id: 'pn-102-1',
        part_number: '15208-65F0A',
        normalized_number: '1520865F0A',
        number_type: 'oem',
      },
    ],
    compatibilities: [
      {
        id: 'comp-3',
        brand_id: 3,
        brand_name: 'نيسان',
        model_id: 301,
        model_name: 'صني',
        generation_id: 3001,
        generation_name: 'N17',
        engine_id: 701,
        engine_label: 'محرك 1.5L',
        year_from: 2012,
        year_to: 2020,
      },
    ],
  },
  {
    id: 103,
    category_id: 3,
    category_name: 'الكهرباء والإشعال',
    name_ar: 'شمعات احتراق ليزر إيريديوم - هيونداي إلنترا',
    name_en: 'Laser Iridium Spark Plugs - Hyundai Elantra',
    sku_prefix: 'SPK-HY11',
    is_universal: false,
    part_numbers: [
      {
        id: 'pn-103-1',
        part_number: '18846-11070',
        normalized_number: '1884611070',
        number_type: 'oem',
      },
    ],
    compatibilities: [
      {
        id: 'comp-4',
        brand_id: 2,
        brand_name: 'هيونداي',
        model_id: 201,
        model_name: 'إلنترا',
        generation_id: 2001,
        generation_name: 'AD',
        engine_id: 601,
        engine_label: 'محرك 1.6L',
        year_from: 2016,
        year_to: 2020,
      },
    ],
  },
];