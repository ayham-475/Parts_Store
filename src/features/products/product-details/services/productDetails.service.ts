// src/features/products/product-details/services/productDetails.service.ts
import { addProductService } from '../../../inventory/services/invontory.services';
import { MOCK_PRODUCT_DETAILS } from '../data/mockProductDetails';
import { StoreOfferItem } from '../types';

export type ProductDetailsData = typeof MOCK_PRODUCT_DETAILS;

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const CONDITION_LABELS: Record<string, string> = {
  new: 'جديد (وكالة / أصلي)',
  used_salvage: 'مستعمل (تشليح مفحوص)',
  remanufactured: 'مجدد معتمد',
};

const QUALITY_LABELS: Record<string, string> = {
  OES_Genuine: 'أصلي وكالة (OES Genuine)',
  OEM: 'مصنّع أصلي (OEM)',
  Premium_Aftermarket: 'بديل تجاري درجة أولى',
  Standard_Aftermarket: 'بديل تجاري قياسي',
};

interface StoreRecord {
  id: string | number;
  store_name?: string;
  city?: string;
}

/**
 * جلب خريطة أسماء المتاجر لعرض الاسم الحقيقي للتاجر في العروض وصندوق الشراء
 */
async function fetchStoresMap(): Promise<Record<string, StoreRecord>> {
  try {
    const res = await fetch(`${API_BASE_URL}/stores`);
    if (!res.ok) return {};
    const stores: StoreRecord[] = await res.json();
    if (!Array.isArray(stores)) return {};

    return stores.reduce<Record<string, StoreRecord>>((acc, store) => {
      acc[String(store.id)] = store;
      return acc;
    }, {});
  } catch {
    return {};
  }
}

/**
 * تحويل سجل مخزون واحد إلى عرض متجر (StoreOfferItem)
 */
function mapRecordToStoreOffer(
  raw: Record<string, any>,
  storesMap: Record<string, StoreRecord>
): StoreOfferItem {
  const baseOffer = MOCK_PRODUCT_DETAILS.offers[0];
  const inv = raw?.inventory ?? raw ?? {};
  const location = raw?.location ?? {};

  const storeId = String(inv.store_id ?? '1');
  const storeInfo = storesMap[storeId];
  const retailPrice = Number(inv.selling_price_yer ?? 0);
  const b2bPrice =
    inv.b2b_price_yer != null ? Number(inv.b2b_price_yer) : retailPrice;

  return {
    ...baseOffer,
    inventoryId: String(raw?.id ?? inv.id ?? ''),
    storeId,
    storeName:
      storeInfo?.store_name ||
      (storeId === '6c33' ? 'متجر العياري لقطع الغيار' : `متجر معتمد #${storeId}`),
    city: storeInfo?.city || 'صنعاء',
    sku: inv.merchant_sku ?? '—',
    retailPrice,
    b2bPrice,
    availableQty: Number(inv.available_qty ?? 0),
    warrantyDays: Number(inv.warranty_days ?? 0),
    preparationTimeHours: Number(inv.preparation_time_hours ?? 1),
    condition: inv.part_condition ?? 'new',
    qualityGrade: inv.quality_grade ?? 'OEM',
    warehouseName: location.warehouse_name ?? 'المستودع الرئيسي',
  } as StoreOfferItem;
}

/**
 * جلب تفاصيل القطعة كاملة مع عروض جميع المتاجر لنفس رقم القطعة
 */
export async function getProductDetailsById(
  productId: string
): Promise<ProductDetailsData | null> {
  const [rawResponse, storesMap] = await Promise.all([
    addProductService.GetInvontries(),
    fetchStoresMap(),
  ]);

  const rawObj = rawResponse as unknown as {
    data?: Record<string, any>[];
    inventories?: Record<string, any>[];
  };

  const list: Record<string, any>[] = Array.isArray(rawResponse)
    ? rawResponse
    : Array.isArray(rawObj?.data)
    ? rawObj.data
    : Array.isArray(rawObj?.inventories)
    ? rawObj.inventories
    : [];

  // 1. البحث عن القطعة المطابقة للمعرّف في الرابط
  const targetRecord = list.find(
    (item) => String(item?.id ?? item?.inventory?.id) === String(productId)
  );

  if (!targetRecord) {
    return null;
  }

  const catalog = targetRecord.catalog ?? {};
  const inv = targetRecord.inventory ?? targetRecord ?? {};
  const images = Array.isArray(targetRecord.images) ? targetRecord.images : [];

  const cleanPartNumber = String(inv.clean_part_number ?? '').trim();
  const displayedPartNumber = String(
    inv.displayed_part_number ?? inv.merchant_sku ?? targetRecord.id
  ).trim();

  // 2. تجميع كل المتاجر التي تبيع نفس القطعة (مع وضع القطعة المختارة أولاً)
  const matchingRecords = list.filter((item) => {
    const itemInv = item?.inventory ?? item ?? {};
    if (itemInv.is_active === false) return false;

    if (String(item?.id) === String(targetRecord.id)) return true;

    const itemClean = String(itemInv.clean_part_number ?? '').trim();
    const itemDisplayed = String(itemInv.displayed_part_number ?? '').trim();

    return (
      (cleanPartNumber !== '' && itemClean === cleanPartNumber) ||
      (displayedPartNumber !== '' && itemDisplayed === displayedPartNumber)
    );
  });

  // ترتيب العروض بحيث يكون العرض الذي نقر عليه المستخدم هو الأول دائماً
  const orderedRecords = [
    targetRecord,
    ...matchingRecords.filter((r) => String(r.id) !== String(targetRecord.id)),
  ];

  const offers: StoreOfferItem[] = orderedRecords.map((rec) =>
    mapRecordToStoreOffer(rec, storesMap)
  );

  // 3. تجهيز وسائط المعرض (ProductGallery)
  const mappedMedia =
    images.length > 0
      ? images.map((img: any, index: number) => ({
          id: `media-${targetRecord.id}-${index}`,
          type: 'image' as const,
          url: typeof img === 'string' ? img : img.image_url,
          alt: catalog.name_ar ?? 'صورة قطعة الغيار',
          caption: `${catalog.name_ar ?? ''} (${displayedPartNumber})`,
        }))
      : MOCK_PRODUCT_DETAILS.media;

  // 4. تجهيز المواصفات الفنية والسيارات المتوافقة
  const technicalSpecs = [
    { label: 'الشركة المصنعة', value: inv.manufacturer_name || 'أصلي معتمد' },
    { label: 'بلد المنشأ', value: inv.country_of_manufacture || 'اليابان' },
    {
      label: 'درجة الجودة',
      value: QUALITY_LABELS[inv.quality_grade] || inv.quality_grade || 'OEM',
    },
    {
      label: 'حالة القطعة',
      value: CONDITION_LABELS[inv.part_condition] || 'جديد',
    },
    {
      label: 'مدة الضمان',
      value: inv.warranty_days ? `${inv.warranty_days} يوم` : 'حسب سياسة المتجر',
    },
    { label: 'رمز التاجر (SKU)', value: inv.merchant_sku || '—' },
    { label: 'التصنيف', value: catalog.category_name || 'قطع غيار عامة' },
  ];

  const compatibleVehicles = Array.isArray(catalog.compatible_vehicles)
    ? catalog.compatible_vehicles.map((v: any, idx: number) => ({
        id: `veh-${targetRecord.id}-${idx}`,
        make: (v.model || '').split(' ')[0] || 'تويوتا',
        model: v.model || 'غير محدد',
        years: v.years || 'جميع الموديلات',
        engine: v.engine || 'قياسي',
        notes: 'تطابق مباشر حسب رقم الوكالة',
      }))
    : MOCK_PRODUCT_DETAILS.compatibleVehicles;

  const nameAr =
    catalog.name_ar ?? inv.name_ar ?? `قطعة غيار رقم ${displayedPartNumber}`;
  const categoryName = catalog.category_name ?? 'قطع الغيار';
  const manufacturerName = inv.manufacturer_name ?? 'OEM';

  return {
    ...MOCK_PRODUCT_DETAILS,
    id: String(targetRecord.id),
    nameAr,
    nameEn: catalog.name_en ?? inv.name_en ?? 'Genuine Auto Spare Part',
    oemManufacturer: manufacturerName,
    oemNumberDisplay: displayedPartNumber,
    oemNumberClean: cleanPartNumber || displayedPartNumber,
    categoryPath: ['الرئيسية', categoryName, manufacturerName],
    shortSummary:
      inv.seller_notes ||
      `${nameAr} من شركة ${manufacturerName} برقم وكالة ${displayedPartNumber}، مطابقة للمواصفات القياسية.`,
    media: mappedMedia,
    technicalSpecs,
    compatibleVehicles,
    offers,
  };
}