import { apiRequest } from '../../lib/api/client';
import { API_ENDPOINTS } from '../../lib/api/endpoints';
import { getOrCreateGuestCartToken } from '../cart/services/cart.services';

export interface FavoriteRecord {
  id: string | number;
  user_id: string | number | null;
  guest_session_token: string | null;
  inventory_id: string;
  created_at: string;
}

function notifyFavoritesChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('riwaq-favorites-updated'));
  }
}

export const FavoritesService = {
  async getFavorites(userId: string | number | null): Promise<FavoriteRecord[]> {
    const guestToken = userId ? null : getOrCreateGuestCartToken();
    if (!userId && !guestToken) return [];

    const query = userId
      ? `user_id=${encodeURIComponent(String(userId))}`
      : `guest_session_token=${encodeURIComponent(String(guestToken))}`;

    const rows = await apiRequest<FavoriteRecord[]>(
      `${API_ENDPOINTS.favorites}?${query}`,
      { method: 'GET' }
    ).catch(() => []);

    return Array.isArray(rows) ? rows : [];
  },

  async toggleFavorite(
    userId: string | number | null,
    inventoryId: string
  ): Promise<boolean> {
    const existing = await FavoritesService.getFavorites(userId);
    const match = existing.find(
      (f) => String(f.inventory_id) === String(inventoryId)
    );

    if (match) {
      await apiRequest(
        `${API_ENDPOINTS.favorites}/${encodeURIComponent(String(match.id))}`,
        { method: 'DELETE' }
      );
      notifyFavoritesChanged();
      return false;
    }

    const guestToken = userId ? null : getOrCreateGuestCartToken();
    await apiRequest(API_ENDPOINTS.favorites, {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId,
        guest_session_token: guestToken,
        inventory_id: String(inventoryId),
        created_at: new Date().toISOString(),
      }),
    });
    notifyFavoritesChanged();
    return true;
  },
};
