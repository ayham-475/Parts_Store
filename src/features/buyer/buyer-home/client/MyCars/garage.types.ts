export type VehicleVerificationSource = 'vin_decoded' | 'manual_tree';

export interface VehicleBrandOption {
  id: number;
  nameAr: string;
  nameEn: string;
  country: string;
}

export interface VehicleModelOption {
  id: number;
  brandId: number;
  nameAr: string;
  nameEn: string;
  bodyType: string;
}

export interface VehicleGenerationOption {
  id: number;
  modelId: number;
  code: string;
  yearFrom: number;
  yearTo: number;
}

export interface VehicleEngineOption {
  id: number;
  generationId: number;
  vehicleConfigId: number;
  engineCode: string;
  displacement: string;
  fuelType: 'بنزين' | 'ديزل' | 'هايبرد';
  transmission: 'أوتوماتيك' | 'عادي' | 'CVT';
  driveType: 'دفع أمامي (FWD)' | 'دفع خلفي (RWD)' | 'دفع رباعي (4WD/AWD)';
}

export interface SavedCustomerVehicle {
  id: string;
  userId: string;
  vehicleConfigId: number;
  brandId: number;
  brandNameAr: string;
  brandNameEn: string;
  modelId: number;
  modelNameAr: string;
  modelNameEn: string;
  generationCode: string;
  year: number;
  engineLabel: string;
  transmissionLabel: string;
  driveTypeLabel: string;
  vinNumber?: string;
  factoryColorCode?: string;
  nickname: string;
  isDefault: boolean;
  verificationSource: VehicleVerificationSource;
  compatiblePartsCount: number;
  createdAt: string;
}

export interface VehicleUpsertPayload {
  vehicleConfigId: number;
  brandId: number;
  brandNameAr: string;
  brandNameEn: string;
  modelId: number;
  modelNameAr: string;
  modelNameEn: string;
  generationCode: string;
  year: number;
  engineLabel: string;
  transmissionLabel: string;
  driveTypeLabel: string;
  vinNumber?: string;
  factoryColorCode?: string;
  nickname: string;
  isDefault: boolean;
  verificationSource: VehicleVerificationSource;
}