export type MasterPartMode = 'existing' | 'new';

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

export type PartNumberType = 'oem' | 'aftermarket' | 'cross_reference';

export type InitialMovementType = 'purchase_receipt' | 'stock_adjustment';

export type SubmitActionType = 'publish' | 'draft' | null;

export interface PartCategoryOption {
  id: number;
  name_ar: string;
  name_en: string;
}

export interface PartBrandOption {
  id: number;
  name_ar: string;
  name_en: string;
  country_of_origin: string;
}

export interface VehicleBrandOption {
  id: number;
  name_ar: string;
  name_en: string;
}

export interface VehicleModelOption {
  id: number;
  brand_id: number;
  name_ar: string;
  name_en: string;
}

export interface VehicleGenerationOption {
  id: number;
  model_id: number;
  generation_code: string;
  year_from: number;
  year_to: number;
}

export interface VehicleEngineOption {
  id: number;
  generation_id: number;
  engine_code: string;
  engine_name: string;
}

export interface MasterPartNumberItem {
  id: number;
  part_number: string;
  normalized_number: string;
  number_type: PartNumberType;
  is_primary: boolean;
}

export interface MasterPartOption {
  id: number;
  category_id: number;
  category_name_ar: string;
  name_ar: string;
  name_en: string;
  sku_prefix: string;
  is_universal: boolean;
  part_numbers: MasterPartNumberItem[];
  compatible_summary: string[];
}

export interface CompatibilityDraftRow {
  id: string;
  generation_id: number;
  engine_id: number | null;
  year_from: number;
  year_to: number;
  label: string;
  fitment_notes: string;
}

export interface TechnicalSpecRow {
  id: string;
  key: string;
  value: string;
}

export interface ProductImageDraft {
  id: string;
  file?: File;
  previewUrl: string;
  alt_text: string;
  is_primary: boolean;
  sort_order: number;
}

export interface NewMasterPartDraft {
  category_id: number | '';
  name_ar: string;
  name_en: string;
  description: string;
  is_universal: boolean;
  part_number: string;
  number_type: PartNumberType;
  technical_specs: TechnicalSpecRow[];
  compatibilities: CompatibilityDraftRow[];
}

export interface AddProductFormState {
  // 1. القطعة المرجعية والتوافق
  master_part_mode: MasterPartMode;
  selected_master_part_id: number | '';
  selected_part_number_id: number | '';
  new_master_part: NewMasterPartDraft;

  // 2. البيانات التجارية للمنتج
  part_brand_id: number | '';
  sku: string;
  product_name_ar: string;
  product_name_en: string;
  product_description: string;
  part_condition: PartCondition;
  quality_grade: QualityGrade;
  origin_country: string;
  warranty_days: number;

  // 3. التسعير والمخزون الافتتاحي
  price_yer: string;
  compare_at_price_yer: string;
  quantity_on_hand: string;
  low_stock_threshold: string;
  shelf_location: string;
  initial_movement_type: InitialMovementType;
  initial_movement_note: string;

  // 4. الصور وحالة النشر
  images: ProductImageDraft[];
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
}

export interface FormFeedback {
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface CompletionCheckItem {
  id: string;
  label: string;
  completed: boolean;
  targetSectionId: string;
}

export interface AddProductReferenceData {
  categories: PartCategoryOption[];
  partBrands: PartBrandOption[];
  masterParts: MasterPartOption[];
  vehicleBrands: VehicleBrandOption[];
  vehicleModels: VehicleModelOption[];
  vehicleGenerations: VehicleGenerationOption[];
  vehicleEngines: VehicleEngineOption[];
}

export interface CreateProductResponse {
  id: number;
  sku: string;
  product_name_ar: string;
  is_active: boolean;
}