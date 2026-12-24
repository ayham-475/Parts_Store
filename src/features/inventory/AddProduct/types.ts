export type MasterPartMode = 'existing' | 'new';

export type PartNumberType =
  | 'oem'
  | 'manufacturer'
  | 'aftermarket'
  | 'cross_reference'
  | 'internal';

export type PartCondition =
  | 'new_original'
  | 'new_aftermarket'
  | 'used'
  | 'refurbished';

export type QualityGrade =
  | 'genuine'
  | 'oem'
  | 'premium_aftermarket'
  | 'standard_aftermarket'
  | 'economy'
  | 'unknown';

export type InitialMovementType = 'purchase_receipt' | 'stock_adjustment';

export interface PartCategoryOption {
  id: number;
  name_ar: string;
  name_en: string;
}

export interface PartBrandOption {
  id: number;
  name_ar: string;
  name_en: string;
  country_of_origin?: string;
}

export interface VehicleEngineOption {
  id: number;
  engine_code: string;
  engine_name: string;
}

export interface VehicleGenerationOption {
  id: number;
  generation_name: string;
  year_from: number;
  year_to: number;
  engines: VehicleEngineOption[];
}

export interface VehicleModelOption {
  id: number;
  name_ar: string;
  name_en: string;
  generations: VehicleGenerationOption[];
}

export interface VehicleBrandOption {
  id: number;
  name_ar: string;
  name_en: string;
  models: VehicleModelOption[];
}

export interface PartNumberItem {
  id: string;
  part_number: string;
  normalized_number: string;
  number_type: PartNumberType;
  notes?: string;
}

export interface CompatibilityItem {
  id: string;
  brand_id: number;
  brand_name: string;
  model_id: number;
  model_name: string;
  generation_id: number;
  generation_name: string;
  engine_id?: number | null;
  engine_label?: string;
  year_from: number;
  year_to: number;
  fitment_notes?: string;
}

export interface MasterPartRecord {
  id: number;
  category_id: number;
  category_name: string;
  name_ar: string;
  name_en: string;
  sku_prefix: string;
  is_universal: boolean;
  thumbnail_url?: string;
  part_numbers: PartNumberItem[];
  compatibilities: CompatibilityItem[];
}

export interface ProductImageItem {
  id: string;
  image_url: string;
  file?: File;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
}

export interface AddProductFormState {
  // 1. القطعة المرجعية والتوافق
  master_part_mode: MasterPartMode;
  selected_master_part_id: number | null;
  selected_part_number_id: string | null;

  // حقول إنشاء قطعة مرجعية جديدة (عند mode === 'new')
  new_master_part: {
    category_id: number | '';
    name_ar: string;
    name_en: string;
    description: string;
    is_universal: boolean;
    part_numbers: PartNumberItem[];
    compatibilities: CompatibilityItem[];
  };

  // 2. البيانات التجارية للمنتج (products)
  product_name_ar: string;
  product_name_en: string;
  part_brand_id: number | '';
  sku: string;
  origin_country: string;
  warranty_days: number;
  part_condition: PartCondition;
  quality_grade: QualityGrade;
  product_description: string;

  // 3. التسعير والمخزون الافتتاحي (products + inventory + inventory_movements)
  price_yer: string;
  compare_at_price_yer: string;
  quantity_on_hand: string;
  low_stock_threshold: string;
  shelf_location: string;
  initial_movement_type: InitialMovementType;
  initial_movement_note: string;

  // 4. الصور والوسائط (product_images)
  images: ProductImageItem[];

  // 5. النشر وقنوات العرض
  is_active: boolean;
  channels: {
    online_store: boolean;
    pos: boolean;
  };
}

export interface FormValidationErrors {
  master_part?: string;
  product_name_ar?: string;
  sku?: string;
  price_yer?: string;
  compare_at_price_yer?: string;
  quantity_on_hand?: string;
  low_stock_threshold?: string;
}

export function normalizePartNumber(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}