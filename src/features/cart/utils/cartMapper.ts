import { EnrichedCartItemView } from '../services/cart.services';
import { CartItemUI, QualityGrade, StoreGroupInfo } from '../types';

const VALID_GRADES: QualityGrade[] = [
  'OES_Genuine',
  'OEM',
  'Premium_Aftermarket',
  'Standard_Aftermarket',
];

export interface MappedStoreGroup {
  store: StoreGroupInfo;
  items: CartItemUI[];
}

export function mapEnrichedItemToUI(item: EnrichedCartItemView): CartItemUI {
  const fitment = (item.selected_fitment_criteria_json ?? {}) as Record<
    string,
    any
  >;

  const rawGrade = String(fitment.quality_grade ?? 'OEM') as QualityGrade;
  const qualityGrade: QualityGrade = VALID_GRADES.includes(rawGrade)
    ? rawGrade
    : 'OEM';

  const colorLabel = fitment.color ? `اللون: ${fitment.color}` : 'اللون الافتراضي';
  const dimLabel = fitment.dimensionsText
    ? String(fitment.dimensionsText)
    : fitment.car_name
    ? String(fitment.car_name)
    : item.vehicle_config_id
    ? `غرفة #${item.vehicle_config_id}`
    : 'أبعاد قياسية معتمدة';

  return {
    id: String(item.id),
    storeId: String(item.store_id),
    nameAr: item.partName,
    manufacturerName: item.brandName,
    qualityGrade,
    sourceType: item.source_type,
    rfqCode: fitment.rfq_code ? String(fitment.rfq_code) : undefined,
    warrantyDays: item.warrantyDays,
    oemNumber: item.oemNumber,
    sku: fitment.sku ? String(fitment.sku) : `SKU-${item.inventory_id ?? item.id}`,
    currentUnitPriceYer: item.currentUnitPriceYer,
    b2bUnitPriceYer: item.b2bUnitPriceYer ?? undefined,
    addedUnitPriceYer: Number(item.added_unit_price_yer),
    quantity: Number(item.quantity || 1),
    maxAvailableQty: Math.max(1, Number(item.availableQty || 1)),
    requiredQtyPerVehicle: fitment.required_qty_per_vehicle
      ? Number(fitment.required_qty_per_vehicle)
      : undefined,
    isSelected: Boolean(item.is_selected) && !item.isOutOfStock,
    isSavedForLater: Boolean(item.is_saved_for_later),
    imageEmoji: '🛋️',
    imageUrl: item.imageUrl,
    vehicle: {
      carName: dimLabel,
      engine: fitment.engine ? String(fitment.engine) : colorLabel,
      positionCriteria: fitment.position ? String(fitment.position) : undefined,
      isFitmentVerified: true,
    },
  };
}

/** تجميع القطع حسب store_id في Map واحدة لمنع تكرار مفاتيح المعارض نهائياً */
export function groupCartItemsByStore(
  items: CartItemUI[],
  storesMetaMap?: Map<string, Partial<StoreGroupInfo>>
): MappedStoreGroup[] {
  const groups = new Map<string, MappedStoreGroup>();

  for (const item of items) {
    const storeId = String(item.storeId);
    const existing = groups.get(storeId);

    if (existing) {
      existing.items.push(item);
      continue;
    }

    const meta = storesMetaMap?.get(storeId);
    groups.set(storeId, {
      store: {
        storeId,
        storeName: meta?.storeName ?? `معرض رُوَاق المعتمد #${storeId}`,
        isVerified: meta?.isVerified ?? true,
        trustScore: meta?.trustScore ?? 4.9,
        city: meta?.city ?? 'صنعاء',
        preparationHours: meta?.preparationHours ?? 12,
        returnPolicyDays: meta?.returnPolicyDays ?? 7,
        shippingFeeYer: meta?.shippingFeeYer ?? 15000,
        freeShippingThresholdYer: meta?.freeShippingThresholdYer ?? 250000,
      },
      items: [item],
    });
  }

  return Array.from(groups.values());
}
