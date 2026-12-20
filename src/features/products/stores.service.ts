import { apiRequest } from '../../lib/api/client';
import { API_ENDPOINTS } from '../../lib/api/endpoints';
import type { StoreCardItem } from './TopStoresSection';

const CITY_MAP: Record<number, string> = {
  1: 'صنعاء',
  2: 'عدن',
  3: 'تعز',
  4: 'الحديدة',
  5: 'إب',
  6: 'المكلا',
  7: 'مأرب',
  8: 'ذمار',
};

export interface StoreApiRecord {
  id: string | number;
  user_id?: string | number;
  store_name: string;
  slug?: string;
  logo_url?: string;
  cover_url?: string;
  city_id?: number;
  city?: string;
  address_text?: string;
  trust_score?: number;
  trust_percent?: number;
  reviews_count?: number;
  delivery_time_label?: string;
  supported_brands?: string[];
  is_store_verified?: boolean;
  return_policy_days?: number;
  avg_response_time?: number;
  bio?: string;
  whatsapp_number?: string;
  working_hours_json?: string;
  delivery_offered?: boolean;
  assembly_included?: boolean;
  is_accepting_orders?: boolean;
  is_vacation_mode?: boolean;
}

export function mapStoreToCard(s: StoreApiRecord): StoreCardItem {
  const cityName = s.city || (s.city_id ? CITY_MAP[Number(s.city_id)] : '') || 'صنعاء';
  const rawScore = Number(s.trust_score ?? 4.8);
  const rating = rawScore > 5 ? Number((rawScore / 20).toFixed(1)) : rawScore;
  const trustPercent =
    s.trust_percent ?? (rawScore <= 5 ? Math.round(rawScore * 20) : Math.round(rawScore));

  return {
    id: String(s.id),
    slug: s.slug || String(s.id),
    name: s.store_name || 'معرض مفروشات معتمد',
    bannerUrl: s.cover_url || '/furniture/hero-living.jpg',
    logoUrl: s.logo_url || '/furniture/brand-logo.svg',
    rating,
    reviewsCount: Number(s.reviews_count ?? 85),
    location: s.address_text ? `${cityName} - ${s.address_text}` : cityName,
    deliveryTime: s.delivery_time_label || 'توصيل وتركيب خلال 24 - 48 ساعة',
    specialties:
      Array.isArray(s.supported_brands) && s.supported_brands.length > 0
        ? s.supported_brands.slice(0, 3)
        : ['أثاث فاخر', 'ضمان شامل', 'تركيب مجاني'],
    isVerified: Boolean(s.is_store_verified ?? true),
    trustScore: trustPercent,
    returnPolicyDays: Number(s.return_policy_days ?? 7),
    supportsB2BWholesale: true,
    taxInvoiceAvailable: true,
    avgResponseMinutes: Number(s.avg_response_time ?? 15),
  };
}

export const StoreDirectoryService = {
  async getAllStores(): Promise<StoreCardItem[]> {
    const raw = await apiRequest<StoreApiRecord[]>(API_ENDPOINTS.stores, {
      method: 'GET',
    });
    return (Array.isArray(raw) ? raw : []).map(mapStoreToCard);
  },

  async getStoreRawList(): Promise<StoreApiRecord[]> {
    const raw = await apiRequest<StoreApiRecord[]>(API_ENDPOINTS.stores, {
      method: 'GET',
    });
    return Array.isArray(raw) ? raw : [];
  },

  async getStoreBySlugOrId(slugOrId: string): Promise<StoreApiRecord | null> {
    const list = await StoreDirectoryService.getStoreRawList();
    const target = decodeURIComponent(slugOrId).trim().toLowerCase();
    return (
      list.find(
        (s) =>
          String(s.id).toLowerCase() === target ||
          String(s.slug || '').toLowerCase() === target
      ) ?? null
    );
  },
};
