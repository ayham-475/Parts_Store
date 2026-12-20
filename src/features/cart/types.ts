export type BuyerMode = 'b2c' | 'b2b';
export type CartType = 'standard' | 'express_checkout';

export type QualityGrade =
  | 'OES_Genuine'
  | 'OEM'
  | 'Premium_Aftermarket'
  | 'Standard_Aftermarket';

export interface StoreGroupInfo {
  storeId: string;
  storeName: string;
  isVerified: boolean;
  trustScore: number;
  city: string;
  preparationHours: number;
  returnPolicyDays: number;
  shippingFeeYer: number;
  freeShippingThresholdYer: number;
}

export interface CartItemVehicleInfo {
  vehicleConfigId?: string;
  carName: string;
  engine: string;
  positionCriteria?: string;
  isFitmentVerified?: boolean;
}

export interface CartItemUI {
  id: string;
  storeId: string;
  nameAr: string;
  manufacturerName: string;
  qualityGrade: QualityGrade;
  sourceType: string;
  partCondition?: string;
  rfqCode?: string;
  warrantyDays: number;
  oemNumber: string;
  sku: string;
  currentUnitPriceYer: number;
  b2bUnitPriceYer?: number;
  addedUnitPriceYer: number;
  quantity: number;
  maxAvailableQty: number;
  requiredQtyPerVehicle?: number;
  isSelected: boolean;
  isSavedForLater: boolean;
  imageEmoji: string;
  imageUrl?: string;
  vehicle: CartItemVehicleInfo;
}
