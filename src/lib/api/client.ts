import { stripDangerousKeys } from '../security/sanitize';

export interface ApiOptions extends Omit<RequestInit, 'headers'> {
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
}

const DEFAULT_TIMEOUT_MS = 15000;

/**
 * قراءة التوكن ومعرّف المتجر من الجلسة المحفوظة في المتصفح
 */
function getSessionHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {};

  const sessionHeaders: Record<string, string> = {};

  try {
    const token = localStorage.getItem('access_token');
    if (token && token !== 'undefined' && token !== 'null') {
      sessionHeaders['Authorization'] = `Bearer ${token}`;
    }

    const rawStore = localStorage.getItem('current_store');
    if (rawStore && rawStore !== 'undefined' && rawStore !== 'null') {
      const parsedStore = JSON.parse(rawStore) as { id?: number | string };
      if (parsedStore?.id !== undefined && parsedStore?.id !== null) {
        sessionHeaders['X-Store-Id'] = String(parsedStore.id);
      }
    }
  } catch {
    // تجاهل أي خطأ في قراءة التخزين المحلي دون إيقاف الطلب
  }

  return sessionHeaders;
}

/**
 * استخراج رسالة خطأ واضحة من استجابة الخادم (يدعم JSON Server و REST/Django/Laravel)
 */
function extractErrorMessage(data: unknown, status: number): string {
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;
    if (typeof record.message === 'string' && record.message.trim()) {
      return record.message;
    }
    if (typeof record.detail === 'string' && record.detail.trim()) {
      return record.detail;
    }
    if (typeof record.error === 'string' && record.error.trim()) {
      return record.error;
    }
  }

  if (typeof data === 'string' && data.trim().length > 0) {
    return data;
  }

  return `خطأ في الخادم (الكود: ${status})`;
}

/**
 * التحقق من أن المسار نسبي آمن ومنع حقن روابط خارجية (SSRF / Open Redirect)
 */
function buildSafeApiUrl(baseUrl: string, endpoint: string): URL {
  const cleanEndpoint = endpoint.trim();
  if (
    !cleanEndpoint ||
    /^https?:\/\//i.test(cleanEndpoint) ||
    cleanEndpoint.startsWith('//')
  ) {
    throw new Error(
      'خطأ أمني: يجب أن يكون المسار نسبياً معرفاً داخل API_ENDPOINTS فقط.'
    );
  }

  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const normalizedEndpoint = cleanEndpoint.replace(/^\/+/, '');
  return new URL(`${normalizedBase}/${normalizedEndpoint}`);
}

/**
 * نواة الاتصال الموحدة بالخادم (تُستخدم من قِبل apiRequest و apiPaginatedRequest)
 * عند الانتقال للباك إند الحقيقي: يكفي تغيير NEXT_PUBLIC_API_BASE_URL في .env.local فقط
 */
async function executeRequest(
  endpoint: string,
  options: ApiOptions = {}
): Promise<{ response: Response; data: unknown }> {
  const {
    headers,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal: callerSignal,
    ...requestOptions
  } = options;
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!API_BASE_URL) {
    throw new Error('NEXT_PUBLIC_API_BASE_URL is not configured');
  }

  if (!endpoint) {
    throw new Error(
      'خطأ برمجي: المسار (endpoint) غير معرف. تأكد من إضافته في ملف API_ENDPOINTS.'
    );
  }

  const url = buildSafeApiUrl(API_BASE_URL, endpoint);
  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => timeoutController.abort(), timeoutMs);

  const onCallerAbort = () => timeoutController.abort();
  if (callerSignal) {
    if (callerSignal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException('Aborted', 'AbortError');
    }
    callerSignal.addEventListener('abort', onCallerAbort, { once: true });
  }

  let response: Response;

  try {
    response = await fetch(url.toString(), {
      ...requestOptions,
      signal: timeoutController.signal,
      cache: 'no-store',
      headers: {
        ...(requestOptions.body ? { 'Content-Type': 'application/json' } : {}),
        'X-Requested-With': 'XMLHttpRequest',
        ...getSessionHeaders(),
        ...headers,
      },
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'AbortError') {
      if (callerSignal?.aborted) throw error;
      throw new Error('انتهت مهلة الاتصال بالخادم. يرجى المحاولة مرة أخرى.');
    }
    throw new Error(
      'الخادم مغلق حالياً أو تعذر الاتصال بالشبكة. الرجاء تشغيل السيرفر.'
    );
  } finally {
    clearTimeout(timeoutId);
    if (callerSignal) {
      callerSignal.removeEventListener('abort', onCallerAbort);
    }
  }

  const rawText = await response.text();
  let data: unknown = null;

  try {
    data = rawText ? stripDangerousKeys(JSON.parse(rawText)) : null;
  } catch {
    data = rawText;
  }

  if (!response.ok) {
    throw new Error(extractErrorMessage(data, response.status));
  }

  return { response, data };
}

/**
 * 1. الدالة القياسية للطلبات العادية (GET, POST, PUT, PATCH, DELETE)
 */
export async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const { data } = await executeRequest(endpoint, options);
  return data as T;
}

/**
 * 2. الدالة المرافقة للجداول المرقّمة (تجلب دفعة سجلات + إجمالي العدد)
 */
export async function apiPaginatedRequest<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<PaginatedResponse<T>> {
  const { response, data } = await executeRequest(endpoint, options);

  const headerTotal = response.headers.get('X-Total-Count');
  const paginatedObj =
    data && typeof data === 'object' && !Array.isArray(data)
      ? (data as {
          results?: T[];
          count?: number;
          data?: T[];
          items?: number | T[];
        })
      : null;

  const items: T[] = Array.isArray(data)
    ? (data as T[])
    : Array.isArray(paginatedObj?.data)
    ? paginatedObj.data
    : Array.isArray(paginatedObj?.results)
    ? paginatedObj.results
    : Array.isArray(paginatedObj?.items)
    ? paginatedObj.items
    : [];

  const totalCount = headerTotal
    ? Number(headerTotal)
    : typeof paginatedObj?.items === 'number'
    ? paginatedObj.items
    : typeof paginatedObj?.count === 'number'
    ? paginatedObj.count
    : items.length;

  return { items, totalCount };
}
