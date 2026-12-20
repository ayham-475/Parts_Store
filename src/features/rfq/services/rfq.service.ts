import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import {
  BroadcastRfqPayload,
  BroadcastRfqResult,
  SavedVehicleItem,
} from '../types';

const EP = API_ENDPOINTS as Record<string, string>;
const ROUTES = {
  partRequests: EP.partRequests || '/part_requests',
  partRequestItems: EP.partRequestItems || '/part_request_items',
  partRequestImages: EP.partRequestImages || '/part_request_images',
  savedVehicles: EP.userSavedVehicles || '/user_saved_vehicles',
};

/** ضغط الصورة تلقائياً بصيغة WebP على جهاز المستخدم قبل البث */
export async function compressPhotoToWebP(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 800;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.72));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
    reader.readAsDataURL(file);
  });
}

export const RfqService = {
  /** جلب سيارات المستخدم المحفوظة من user_saved_vehicles (إن وُجدت) */
  async getUserSavedVehicles(
    userId: string | number
  ): Promise<SavedVehicleItem[]> {
    const raw = await apiRequest<any[]>(
      `${ROUTES.savedVehicles}?user_id=${encodeURIComponent(String(userId))}`,
      { method: 'GET' }
    ).catch(() => []);

    if (!Array.isArray(raw)) return [];

    return raw.map((v) => ({
      id: v.id,
      vehicle_config_id: v.vehicle_config_id ?? null,
      title: v.nickname || v.vehicle_title || `مركبة محفوظة #${v.id}`,
      vin_number: v.vin_number || '',
      nickname: v.nickname ?? null,
    }));
  },

  /** بث الطلب وحفظه في الجداول الثلاثة (part_requests + items + images) */
  async broadcastPartRequest(
    payload: BroadcastRfqPayload
  ): Promise<BroadcastRfqResult> {
    const now = new Date().toISOString();
    const ttlHours = payload.urgencyLevel === 'urgent' ? 24 : 48;
    const expiresAt = new Date(
      Date.now() + ttlHours * 60 * 60 * 1000
    ).toISOString();
    const requestCode = `RFQ-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    // 1. إنشاء رأس الطلب في part_requests
    const createdReq = await apiRequest<{ id: string | number }>(
      ROUTES.partRequests,
      {
        method: 'POST',
        body: JSON.stringify({
          request_code: requestCode,
          user_id: payload.userId,
          workshop_id: payload.workshopId,
          vehicle_config_id: payload.vehicleConfigId,
          vehicle_summary_text: payload.vehicleSummaryText,
          vin_number: payload.vinNumber.trim() || null,
          city_id: payload.cityId,
          delivery_district: payload.deliveryDistrict,
          urgency_level: payload.urgencyLevel,
          allow_partial_quotes: payload.allowPartialQuotes,
          notes: payload.notes.trim() || null,
          status: 'routing',
          expires_at: expiresAt,
          created_at: now,
          updated_at: now,
        }),
      }
    );

    // 2. حفظ جميع البنود والصور بالتوازي في part_request_items و part_request_images
    await Promise.all([
      ...payload.items.map((item) =>
        apiRequest(ROUTES.partRequestItems, {
          method: 'POST',
          body: JSON.stringify({
            request_id: createdReq.id,
            category_id: item.categoryId,
            master_part_id: null,
            requested_part_name: item.partName.trim(),
            requested_part_number: item.partNumber.trim() || null,
            requested_qty: Math.max(1, item.quantity),
            requested_condition: item.condition,
            customer_notes: item.notes.trim() || null,
            is_fulfilled: false,
            awarded_quote_item_id: null,
          }),
        })
      ),
      ...payload.photos.map((photo) =>
        apiRequest(ROUTES.partRequestImages, {
          method: 'POST',
          body: JSON.stringify({
            request_id: createdReq.id,
            request_item_id: null,
            image_type: photo.imageType,
            image_url: photo.dataUrl,
            created_at: now,
          }),
        })
      ),
    ]);

    return {
      id: createdReq.id,
      request_code: requestCode,
      expires_at: expiresAt,
      items_count: payload.items.length,
      images_count: payload.photos.length,
    };
  },
};