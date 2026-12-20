export type QualityGrade =
  | 'OES_Genuine'
  | 'OEM'
  | 'Premium_Aftermarket'
  | 'Standard_Aftermarket';

export type PartCondition = 'new' | 'used_salvage' | 'remanufactured';
export type BuyerMode = 'b2c' | 'b2b';

export interface ProductMediaItem {
  id: string;
  url: string;
  emojiFallback: string;
  title: string;
  type: 'seller_photo' | 'engineering_diagram';
}

export interface StoreOfferItem {
  inventoryId: string;
  storeId: string;
  storeName: string;
  city: string;
  trustScore: number;
  reviewsCount: number;
  isStoreVerified: boolean;
  manufacturerName: string;
  countryOfManufacture: string;
  qualityGrade: QualityGrade;
  partCondition: PartCondition;
  merchantSku: string;
  warrantyDays: number;
  returnPolicyDays: number;
  preparationTimeHours: number;
  shippingFeeYer: number;
  availableQty: number;
  sellingPriceYer: number;
  b2bPriceYer?: number;
  sellerNotes?: string;
}

export interface CompatibleVehicleRow {
  id: string;
  brand: string;
  model: string;
  generation: string;
  years: string;
  engine: string;
  requiredQtyPerVehicle: number;
  fitmentNotes?: string;
}

export interface PartReferenceNumber {
  id: string;
  manufacturer: string;
  partNumber: string;
  type: 'supersession_new' | 'supersession_old' | 'cross_reference';
  note?: string;
}

export interface ProductReviewItem {
  id: string;
  authorName: string;
  authorRole: 'individual';
  vehicleUsed: string;
  rating: number;
  comment: string;
  createdAt: string;
  isVerifiedPurchase: boolean;
}

export interface ProductDetailsData {
  masterPartId: string;
  categoryPath: string[];
  nameAr: string;
  nameEn: string;
  oemNumberDisplay: string;
  oemNumberClean: string;
  oemManufacturer: string;
  shortSummary: string;
  requiredQtyPerVehicle: number;
  media: ProductMediaItem[];
  technicalSpecs: { label: string; value: string }[];
  offers: StoreOfferItem[];
  compatibleVehicles: CompatibleVehicleRow[];
  referenceNumbers: PartReferenceNumber[];
  reviews: ProductReviewItem[];
}