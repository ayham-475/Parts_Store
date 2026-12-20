import { apiRequest } from '../../../../lib/api/client';
import { API_ENDPOINTS } from '../../../../lib/api/endpoints';
import { sanitizeRichNote, sanitizeText } from '../../../../lib/security/sanitize';
import { DEFAULT_SAVED_ROOMS } from '../data/mockProductDetails';
import {
  ProductColorOption,
  ProductDetailsData,
  ProductMediaItem,
  ProductReviewItem,
  QualityGrade,
  RoomFitmentResult,
  StoreOffer,
  UserSavedRoom,
} from '../types';

interface RawInventoryRecord {
  id: string | number;
  catalog?: Record<string, any>;
  location?: Record<string, any>;
  inventory?: Record<string, any>;
  images?: Array<{ image_url?: string; is_primary?: boolean; sort_order?: number }>;
}

interface RawStoreRecord {
  id: string | number;
  store_name?: string;
  slug?: string;
  city?: string;
  trust_score?: number;
  trust_percent?: number;
  delivery_time_label?: string;
  return_policy_days?: number;
  assembly_included?: boolean;
}

interface RawReviewRecord {
  id: string | number;
  inventory_id: string | number;
  user_id?: string | number | null;
  author_name?: string;
  rating?: number;
  comment?: string;
  verified_purchase?: boolean;
  created_at?: string;
}

interface RawSavedRoomRecord {
  id: string | number;
  user_id?: string | number;
  nickname?: string;
  room_name?: string;
  room_type?: string;
  width_cm?: number;
  length_cm?: number;
  height_cm?: number;
  style?: string;
  is_default?: boolean;
}

export function checkRoomFitment(
  dimensionsCm: { width: number; depth: number; height: number },
  room: Pick<UserSavedRoom, 'widthCm' | 'lengthCm' | 'heightCm' | 'nickname'> | null
): RoomFitmentResult {
  if (!room || !room.widthCm || !room.lengthCm) {
    return {
      status: 'unknown',
      headline: 'اختر غرفة للتحقق من ملاءمة المقاسات',
      explanation: `أبعاد هذه القطعة: العرض ${dimensionsCm.width} سم × العمق ${dimensionsCm.depth} سم × الارتفاع ${dimensionsCm.height} سم.`,
    };
  }

  // ملاءمة المساحة مع ترك ممر حركة مريح لا يقل عن 70 سم أمام القطعة
  const minRoomSide = Math.min(room.widthCm, room.lengthCm);
  const maxRoomSide = Math.max(room.widthCm, room.lengthCm);
  const fitsOrientationA =
    dimensionsCm.width <= maxRoomSide - 40 && dimensionsCm.depth + 70 <= minRoomSide;
  const fitsOrientationB =
    dimensionsCm.width <= minRoomSide - 30 && dimensionsCm.depth + 70 <= maxRoomSide;

  if (dimensionsCm.height > (room.heightCm || 300) - 10) {
    return {
      status: 'too_large',
      headline: `الارتفاع قد يكون ضيقاً على "${room.nickname}"`,
      explanation: `ارتفاع القطعة (${dimensionsCm.height} سم) قريب جداً من سقف الغرفة (${room.heightCm} سم).`,
    };
  }

  if (fitsOrientationA || fitsOrientationB) {
    const clearance = Math.max(
      0,
      Math.round(Math.min(room.widthCm, room.lengthCm) - dimensionsCm.depth)
    );
    return {
      status: 'exact',
      headline: `مقاس متوافق تماماً مع "${room.nickname}"`,
      explanation: `أبعاد القطعة (${dimensionsCm.width}×${dimensionsCm.depth} سم) تلائم الغرفة (${room.widthCm}×${room.lengthCm} سم) مع ممر حركة مريح بحدود ${clearance} سم.`,
    };
  }

  if (
    dimensionsCm.width <= maxRoomSide &&
    dimensionsCm.depth <= minRoomSide
  ) {
    return {
      status: 'tight',
      headline: `متوافق بمساحة ضيقة داخل "${room.nickname}"`,
      explanation: `القطعة تدخل ضمن أبعاد الغرفة (${room.widthCm}×${room.lengthCm} سم) لكنها قد تترك ممراً أضيق من 70 سم، يمكنك طلب تفصيل بمقاس مخصص.`,
    };
  }

  return {
    status: 'too_large',
    headline: `المقاس أكبر من أبعاد "${room.nickname}"`,
    explanation: `عرض القطعة (${dimensionsCm.width} سم) يتجاوز الحد المثالي لغرفتك (${room.widthCm}×${room.lengthCm} سم). ننصح بطلب تفصيل بمقاس خاص عبر RFQ.`,
  };
}

function buildOfferFromInventory(
  raw: RawInventoryRecord,
  storesMap: Map<string, RawStoreRecord>
): StoreOffer {
  const inv = raw.inventory ?? {};
  const catalog = raw.catalog ?? {};
  const storeId = String(inv.store_id ?? '6c33');
  const store = storesMap.get(storeId);
  const rawScore = Number(store?.trust_score ?? 4.8);
  const trustScore =
    store?.trust_percent ??
    (rawScore <= 5 ? Math.round(rawScore * 20) : Math.round(rawScore));

  return {
    id: `offer-${raw.id}-${storeId}`,
    inventoryId: String(raw.id),
    storeId,
    storeName: store?.store_name || String(inv.manufacturer_name || 'معرض رُوَاق المعتمد'),
    slug: store?.slug || storeId,
    city: store?.city || 'صنعاء',
    rating: rawScore > 5 ? Number((rawScore / 20).toFixed(1)) : rawScore,
    trustScore,
    sellingPrice: Number(inv.selling_price_yer ?? 0),
    b2bPrice: inv.b2b_price_yer ? Number(inv.b2b_price_yer) : undefined,
    oldPrice: inv.old_price_yer ? Number(inv.old_price_yer) : undefined,
    qualityGrade: (inv.quality_grade as QualityGrade) || 'OES_Genuine',
    warrantyDays: Number(inv.warranty_days ?? 1825),
    prepTimeHours: Number(inv.preparation_time_hours ?? 24),
    availableQty: Number(inv.available_qty ?? 0),
    assemblyIncluded: Boolean(catalog.assembly_included ?? store?.assembly_included ?? true),
    deliveryLabel: store?.delivery_time_label || 'توصيل وتركيب خلال 24 - 48 ساعة',
    returnPolicyDays: Number(store?.return_policy_days ?? 7),
    notes: inv.seller_notes ? String(inv.seller_notes) : undefined,
  };
}

export const ProductDetailsService = {
  async getProductById(productId: string): Promise<ProductDetailsData | null> {
    const cleanId = decodeURIComponent(productId).trim();
    const [allInventories, allStores, allReviews] = await Promise.all([
      apiRequest<RawInventoryRecord[]>(API_ENDPOINTS.inventory, { method: 'GET' }).catch(
        () => []
      ),
      apiRequest<RawStoreRecord[]>(API_ENDPOINTS.stores, { method: 'GET' }).catch(() => []),
      apiRequest<RawReviewRecord[]>(
        `${API_ENDPOINTS.reviews}?inventory_id=${encodeURIComponent(cleanId)}`,
        { method: 'GET' }
      ).catch(() => []),
    ]);

    const storesMap = new Map<string, RawStoreRecord>();
    (Array.isArray(allStores) ? allStores : []).forEach((s) =>
      storesMap.set(String(s.id), s)
    );

    const invList = Array.isArray(allInventories) ? allInventories : [];
    const target = invList.find(
      (item) =>
        String(item.id) === cleanId ||
        String(item.inventory?.merchant_sku ?? '').toLowerCase() === cleanId.toLowerCase()
    );

    if (!target) return null;

    const catalog = target.catalog ?? {};
    const inv = target.inventory ?? {};
    const primaryOffer = buildOfferFromInventory(target, storesMap);

    // جمع عروض المعارض الأخرى لنفس الموديل أو نفس القسم لتسهيل المقارنة
    const siblingOffers = invList
      .filter(
        (item) =>
          String(item.id) !== String(target.id) &&
          (item.catalog?.master_part_id === catalog.master_part_id ||
            item.catalog?.category_id === catalog.category_id)
      )
      .slice(0, 3)
      .map((item) => buildOfferFromInventory(item, storesMap));

    const offers = [primaryOffer, ...siblingOffers];

    const rawImages = Array.isArray(target.images) ? target.images : [];
    const media: ProductMediaItem[] =
      rawImages.length > 0
        ? rawImages.map((img, index) => ({
            id: `media-${target.id}-${index}`,
            url: img.image_url || '/furniture/sofa-velvet.jpg',
            type: 'seller_photo',
            title:
              index === 0
                ? String(catalog.name_ar || 'صورة رئيسية')
                : `زاوية عرض إضافية (${index + 1})`,
            emojiFallback: '🛋️',
          }))
        : [
            {
              id: `media-${target.id}-fallback`,
              url: '/furniture/sofa-velvet.jpg',
              type: 'seller_photo',
              title: String(catalog.name_ar || 'معاينة القطعة'),
              emojiFallback: '🛋️',
            },
          ];

    const dims = catalog.dimensions_cm ?? {};
    const dimensionsCm = {
      width: Number(dims.width ?? 220),
      depth: Number(dims.depth ?? 90),
      height: Number(dims.height ?? 85),
    };

    const colors: ProductColorOption[] = Array.isArray(catalog.colors) && catalog.colors.length > 0
      ? catalog.colors
      : [{ name: 'البيج الملكي', hex: '#D6C7B2' }];

    const reviews: ProductReviewItem[] = (Array.isArray(allReviews) ? allReviews : []).map(
      (rev) => ({
        id: String(rev.id),
        inventoryId: String(rev.inventory_id),
        userId: rev.user_id,
        authorName: rev.author_name || 'عميل رُوَاق',
        rating: Number(rev.rating ?? 5),
        comment: rev.comment || '',
        verifiedPurchase: Boolean(rev.verified_purchase ?? true),
        createdAt: rev.created_at || new Date().toISOString(),
      })
    );

    const warrantyYears = Math.max(1, Math.round(primaryOffer.warrantyDays / 365));

    const specs = [
      { label: 'رمز القطعة (SKU)', value: String(inv.displayed_part_number || target.id) },
      { label: 'القسم', value: String(catalog.category_name || 'مفروشات') },
      { label: 'الطراز التصميمي', value: String(catalog.style || 'مودرن إيطالي') },
      { label: 'الخامات الأساسية', value: String(catalog.material || 'خشب زان وأقمشة فاخرة') },
      {
        label: 'الأبعاد الهندسية',
        value: `العرض ${dimensionsCm.width} × العمق ${dimensionsCm.depth} × الارتفاع ${dimensionsCm.height} سم`,
      },
      {
        label: 'بلد المنشأ / التصنيع',
        value: String(inv.country_of_manufacture || 'صناعة متقنة ومضمونة'),
      },
      {
        label: 'التركيب المنزلي',
        value: catalog.assembly_included !== false ? 'شامل التوصيل والتركيب' : 'تغليف جاهز للشحن',
      },
      {
        label: 'فترة الضمان الهيكلي',
        value: `${warrantyYears} ${warrantyYears === 1 ? 'سنة' : 'سنوات'} (${primaryOffer.warrantyDays} يوماً)`,
      },
    ];

    if (catalog.weight_kg) {
      specs.push({ label: 'الوزن التقريبي', value: `${catalog.weight_kg} كجم` });
    }
    if (catalog.seating_capacity) {
      specs.push({ label: 'سعة الجلوس', value: `${catalog.seating_capacity} أشخاص` });
    }

    return {
      id: String(target.id),
      storeId: primaryOffer.storeId,
      masterPartId: Number(catalog.master_part_id ?? 1),
      nameAr: String(catalog.name_ar || 'قطعة أثاث فاخرة'),
      nameEn: String(catalog.name_en || ''),
      sku: String(inv.displayed_part_number || target.id),
      categoryId: Number(catalog.category_id ?? 1),
      categoryName: String(catalog.category_name || 'الأثاث المنزلي'),
      brandName: String(inv.manufacturer_name || 'RIWAQ Atelier'),
      style: String(catalog.style || 'مودرن إيطالي'),
      material: String(catalog.material || 'خشب زان معالج'),
      countryOfManufacture: String(inv.country_of_manufacture || 'تجميع فاخر'),
      dimensionsCm,
      weightKg: catalog.weight_kg ? Number(catalog.weight_kg) : undefined,
      seatingCapacity: catalog.seating_capacity ? Number(catalog.seating_capacity) : undefined,
      assemblyIncluded: catalog.assembly_included !== false,
      colors,
      rating: Number(catalog.rating ?? 4.8),
      reviewsCount: reviews.length > 0 ? Math.max(reviews.length, Number(catalog.reviews_count ?? 0)) : Number(catalog.reviews_count ?? 12),
      description: String(
        inv.seller_notes ||
          'تصميم هندسي يجمع بين الراحة اليومية والمتانة طويلة الأمد مع تشطيب فاخر ومواد صديقة للبيئة.'
      ),
      media,
      specs,
      offers,
      defaultOffer: primaryOffer,
      reviews,
      compatibilities: Array.isArray(catalog.compatible_vehicles)
        ? catalog.compatible_vehicles
        : [],
    };
  },

  async getUserSavedRooms(userId?: string | number | null): Promise<UserSavedRoom[]> {
    try {
      const endpoint = userId
        ? `${API_ENDPOINTS.savedRooms}?user_id=${encodeURIComponent(String(userId))}`
        : API_ENDPOINTS.savedRooms;
      const rows = await apiRequest<RawSavedRoomRecord[]>(endpoint, { method: 'GET' });
      if (!Array.isArray(rows) || rows.length === 0) return DEFAULT_SAVED_ROOMS;

      return rows.map((r) => ({
        id: String(r.id),
        nickname: r.room_name || r.nickname || 'غرفة محفوظة',
        roomType: r.room_type || 'living',
        widthCm: Number(r.width_cm ?? 500),
        lengthCm: Number(r.length_cm ?? 400),
        heightCm: Number(r.height_cm ?? 300),
        style: r.style || 'مودرن',
        isDefault: Boolean(r.is_default),
      }));
    } catch {
      return DEFAULT_SAVED_ROOMS;
    }
  },

  async submitReview(input: {
    inventoryId: string;
    userId?: string | number | null;
    authorName: string;
    rating: number;
    comment: string;
  }): Promise<ProductReviewItem> {
    const cleanAuthor = sanitizeText(input.authorName) || 'عميل رُوَاق';
    const cleanComment = sanitizeRichNote(input.comment, 800);
    const safeRating = Math.min(5, Math.max(1, Math.round(Number(input.rating) || 5)));

    const created = await apiRequest<RawReviewRecord>(API_ENDPOINTS.reviews, {
      method: 'POST',
      body: JSON.stringify({
        inventory_id: String(input.inventoryId),
        user_id: input.userId ?? null,
        author_name: cleanAuthor,
        rating: safeRating,
        comment: cleanComment,
        verified_purchase: Boolean(input.userId),
        created_at: new Date().toISOString(),
      }),
    });

    return {
      id: String(created.id),
      inventoryId: String(created.inventory_id),
      userId: created.user_id,
      authorName: created.author_name || cleanAuthor,
      rating: Number(created.rating ?? safeRating),
      comment: created.comment || cleanComment,
      verifiedPurchase: Boolean(created.verified_purchase),
      createdAt: created.created_at || new Date().toISOString(),
    };
  },
};
