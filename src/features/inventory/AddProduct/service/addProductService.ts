import { FALLBACK_REFERENCE_DATA } from '../constants';
import type {
  AddProductReferenceData,
  CreateProductResponse,
} from '../types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

function extractErrorMessage(data: unknown, fallback: string): string {
  if (typeof data === 'object' && data !== null) {
    const record = data as Record<string, unknown>;
    if (typeof record.detail === 'string') return record.detail;
    if (typeof record.error === 'string') return record.error;
    if (typeof record.message === 'string') return record.message;
  }
  return fallback;
}

export const addProductService = {
  async fetchReferenceData(token?: string): Promise<AddProductReferenceData> {
    if (!API_BASE) {
      return FALLBACK_REFERENCE_DATA;
    }

    const headers: HeadersInit = token
      ? { Authorization: `Bearer ${token}` }
      : {};

    const res = await fetch(`${API_BASE}/products/reference-data/`, {
      headers,
      cache: 'no-store',
    });

    if (!res.ok) {
      throw new Error('تعذر تحميل بيانات الكتالوج والمركبات من الخادم');
    }

    return res.json();
  },

  async createProduct(
    formData: FormData,
    token?: string
  ): Promise<CreateProductResponse> {
    if (!API_BASE) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      const rawPayload = formData.get('payload');
      const parsed =
        typeof rawPayload === 'string' ? JSON.parse(rawPayload) : {};

      return {
        id: Math.floor(1000 + Math.random() * 9000),
        sku: parsed?.product?.sku || 'SKU-DEMO',
        product_name_ar: parsed?.product?.product_name_ar || 'منتج جديد',
        is_active: Boolean(parsed?.product?.is_active),
      };
    }

    const headers: HeadersInit = token
      ? { Authorization: `Bearer ${token}` }
      : {};

    const res = await fetch(`${API_BASE}/products/`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(
        extractErrorMessage(
          data,
          'تعذر حفظ المنتج، يرجى مراجعة البيانات المدخلة'
        )
      );
    }

    return data as CreateProductResponse;
  },
};