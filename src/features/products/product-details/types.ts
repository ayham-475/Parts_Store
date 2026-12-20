export type QualityGrade =
  | 'OES_Genuine'
  | 'OEM'
  | 'Premium_Aftermarket'
  | 'Standard_Aftermarket';

export interface ProductDimensions {
  width: number;
  depth: number;
  height: number;
}

export interface ProductColorOption {
  name: string;
  hex: string;
}

export interface ProductMediaItem {
  id: string;
  url: string;
  type: 'seller_photo' | 'engineering_diagram';
  title: string;
  emojiFallback?: string;
}

export interface ProductSpecRow {
  label: string;
  value: string;
}

export interface ProductReviewItem {
  id: string;
  inventoryId: string;
  userId?: string | number | null;
  authorName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface StoreOffer {
  id: string;
  inventoryId: string;
  storeId: string;
  storeName: string;
  slug: string;
  city: string;
  rating: number;
  trustScore: number;
  sellingPrice: number;
  b2bPrice?: number;
  oldPrice?: number;
  qualityGrade: QualityGrade;
  warrantyDays: number;
  prepTimeHours: number;
  availableQty: number;
  assemblyIncluded: boolean;
  deliveryLabel: string;
  returnPolicyDays: number;
  notes?: string;
}

export interface UserSavedRoom {
  id: string;
  nickname: string;
  roomType: string;
  widthCm: number;
  lengthCm: number;
  heightCm: number;
  style: string;
  isDefault?: boolean;
}

export interface RoomFitmentResult {
  status: 'exact' | 'tight' | 'too_large' | 'unknown';
  headline: string;
  explanation: string;
}

export interface ProductDetailsData {
  id: string;
  storeId: string;
  masterPartId: number;
  nameAr: string;
  nameEn: string;
  sku: string;
  categoryId: number;
  categoryName: string;
  brandName: string;
  style: string;
  material: string;
  countryOfManufacture: string;
  dimensionsCm: ProductDimensions;
  weightKg?: number;
  seatingCapacity?: number;
  assemblyIncluded: boolean;
  colors: ProductColorOption[];
  rating: number;
  reviewsCount: number;
  description: string;
  media: ProductMediaItem[];
  specs: ProductSpecRow[];
  offers: StoreOffer[];
  defaultOffer: StoreOffer;
  reviews: ProductReviewItem[];
  compatibilities: Array<{ model: string; years: string; engine: string }>;
}
