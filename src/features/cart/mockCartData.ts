import { CartItemUI, StoreGroupInfo } from './types';

export const MOCK_STORES: Record<string, StoreGroupInfo> = {
  '6c33': {
    storeId: '6c33',
    storeName: 'معارض رُوَاق الفاخرة — صنعاء',
    city: 'صنعاء - شارع الخمسين',
    trustScore: 4.9,
    isVerified: true,
    preparationHours: 12,
    returnPolicyDays: 7,
    shippingFeeYer: 15000,
    freeShippingThresholdYer: 250000,
  },
  'store-2': {
    storeId: 'store-2',
    storeName: 'دار التراث للمجالس والديكورات',
    city: 'صنعاء - حدة',
    trustScore: 4.8,
    isVerified: true,
    preparationHours: 24,
    returnPolicyDays: 7,
    shippingFeeYer: 15000,
    freeShippingThresholdYer: 300000,
  },
};

export const INITIAL_CART_ITEMS: CartItemUI[] = [
  {
    id: 'ci-1',
    storeId: '6c33',
    sourceType: 'direct_inventory',
    nameAr: 'كنبة ثلاثية مخمل زمردي فاخرة — سلسلة أرين',
    oemNumber: 'RWQ-SOF-2026',
    sku: 'RWQ-SOF-2026',
    manufacturerName: 'RIWAQ Atelier',
    qualityGrade: 'OES_Genuine',
    partCondition: 'new',
    warrantyDays: 1825,
    imageEmoji: '🛋️',
    imageUrl: '/furniture/sofa-velvet.jpg',
    vehicle: {
      vehicleConfigId: 'room-1',
      carName: '225×92×84 سم',
      engine: 'اللون: أخضر زمردي',
      positionCriteria: 'شامل التوصيل والتركيب',
      isFitmentVerified: true,
    },
    quantity: 1,
    maxAvailableQty: 18,
    addedUnitPriceYer: 195000,
    currentUnitPriceYer: 195000,
    b2bUnitPriceYer: 172000,
    isSelected: true,
    isSavedForLater: false,
  },
];
