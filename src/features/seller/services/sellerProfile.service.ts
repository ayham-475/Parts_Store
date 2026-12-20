import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import {
  EditableProfilePayload,
  StoreOwnerData,
  StoreProfileData,
  WorkingHoursParsed,
} from '../profile/types';

export function parseStoreWorkingHours(raw: unknown): WorkingHoursParsed {
  const fallback: WorkingHoursParsed = {
    mode: 'single_shift',
    days: 'السبت - الخميس',
    from: '08:00',
    to: '15:00',
  };
  if (!raw) return fallback;
  try {
    const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return {
      mode: obj?.mode === 'double_shift' ? 'double_shift' : 'single_shift',
      days: String(obj?.days || 'السبت - الخميس'),
      from: String(obj?.from || '08:00'),
      to: String(obj?.to || '15:00'),
      eveningFrom: obj?.eveningFrom ? String(obj.eveningFrom) : undefined,
      eveningTo: obj?.eveningTo ? String(obj.eveningTo) : undefined,
    };
  } catch {
    return fallback;
  }
}

export const SellerProfileService = {
  /** جلب بيانات المتجر وصاحبه للعرض في البروفايل */
  async getProfile(
    userId: string | number,
    storeId?: string | number | null
  ): Promise<{ store: StoreProfileData; owner: StoreOwnerData } | null> {
    const [owner, store] = await Promise.all([
      apiRequest<StoreOwnerData>(
        `${API_ENDPOINTS.users}/${encodeURIComponent(String(userId))}`,
        { method: 'GET' }
      ).catch(() => null),
      storeId
        ? apiRequest<StoreProfileData>(
            `${API_ENDPOINTS.stores}/${encodeURIComponent(String(storeId))}`,
            { method: 'GET' }
          ).catch(() => null)
        : apiRequest<StoreProfileData[]>(
            `${API_ENDPOINTS.stores}?user_id=${encodeURIComponent(String(userId))}`,
            { method: 'GET' }
          )
            .then((list) =>
              Array.isArray(list) && list.length > 0 ? list[0] : null
            )
            .catch(() => null),
    ]);

    if (!owner || !store) return null;

    return {
      owner,
      store: {
        ...store,
        supported_brands: Array.isArray(store.supported_brands)
          ? store.supported_brands
          : [],
      },
    };
  },

  /** تحديث البيانات المعروضة في البروفايل فقط */
  async updateDisplayedProfile(
    storeId: string | number,
    userId: string | number,
    payload: EditableProfilePayload
  ): Promise<{ store: StoreProfileData; owner: StoreOwnerData }> {
    const now = new Date().toISOString();

    const [updatedStore, updatedOwner] = await Promise.all([
      apiRequest<StoreProfileData>(
        `${API_ENDPOINTS.stores}/${encodeURIComponent(String(storeId))}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            store_name: payload.store_name,
            slug: payload.slug,
            bio: payload.bio,
            logo_url: payload.logo_url,
            cover_url: payload.cover_url,
            city_id: payload.city_id,
            address_text: payload.address_text,
            whatsapp_number: payload.whatsapp_number,
            supported_brands: payload.supported_brands,
            updated_at: now,
          }),
        }
      ),
      apiRequest<StoreOwnerData>(
        `${API_ENDPOINTS.users}/${encodeURIComponent(String(userId))}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            email: payload.email,
            updated_at: now,
          }),
        }
      ),
    ]);

    return { store: updatedStore, owner: updatedOwner };
  },
};