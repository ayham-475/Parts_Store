export interface ApiOptions extends Omit<RequestInit, 'headers'> {
  headers?: Record<string, string>;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
}

/**
- قراءة التوكن ومعرّف المتجر من الجلسة المحفوظة في المتصفح
- متطابق مع مفاتيح التخزين في AuthSessionContext (access_token, current_store)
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
- استخراج رسالة خطأ واضحة من استجابة الخادم (يدعم JSON Server و Django REST Framework)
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
- نواة الاتصال الموحدة بالخادم (تُستخدم من قِبل apiRequest و apiPaginatedRequest)
 */
async function executeRequest(
  endpoint: string,
  options: ApiOptions = {}
): Promise<{ response: Response; data: unknown }> {
  const { headers, ...requestOptions } = options;
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!API_BASE_URL) {
    throw new Error('NEXT_PUBLIC_API_BASE_URL is not configured');
  }

  if (!endpoint) {
    throw new Error(
      'خطأ برمجي: المسار (endpoint) غير معرف. تأكد من إضافته في ملف API_ENDPOINTS.'
    );
  }

  const url = new URL(
    `${API_BASE_URL.replace(/\/+$/, '')}/${endpoint.replace(/^\/+/, '')}`
  );

  // ✅ التعديل الوحيد: تجاهل Content-Type عند إرسال FormData
  const isFormData =
    typeof FormData !== 'undefined' && requestOptions.body instanceof FormData;

  const requestHeaders: Record<string, string> = {
    ...(requestOptions.body && !isFormData
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...getSessionHeaders(),
    ...headers,
  };

  if (isFormData) {
    for (const key of Object.keys(requestHeaders)) {
      if (key.toLowerCase() === 'content-type') {
        delete requestHeaders[key];
      }
    }
  }

  let response: Response;

  try {
    response = await fetch(url.toString(), {
      ...requestOptions,
      cache: 'no-store',
      headers: requestHeaders,
    });
  } catch (error: unknown) {
    // إذا أُلغي الطلب عمداً أثناء الكتابة السريعة في البحث، نعيد تمرير AbortError كما هو
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }
    throw new Error('الخادم مغلق حالياً أو تعذر الاتصال بالشبكة. الرجاء تشغيل السيرفر.');
  }

  // قراءة الاستجابة كنص مرة واحدة لتجنب خطأ (body stream already read) ودعم ردود 204 الفارغة
  const rawText = await response.text();
  let data: unknown = null;

  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    data = rawText;
  }

  if (!response.ok) {
    throw new Error(extractErrorMessage(data, response.status));
  }

  return { response, data };
}

/**
- 1. الدالة القياسية للطلبات العادية (GET, POST, PUT, PATCH, DELETE)
 */
export async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const { data } = await executeRequest(endpoint, options);
  return data as T;
}

/**
- 2. الدالة المرافقة للجداول المرقّمة (تجلب 20 سجلاً + إجمالي العدد لدعم زر "عرض المزيد")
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

  // استخراج المصفوفة بمرونة: مصفوفة مباشرة أو json-server v1 (data) أو Django (results)
  const items: T[] = Array.isArray(data)
    ? (data as T[])
    : Array.isArray(paginatedObj?.data)
    ? paginatedObj.data
    : Array.isArray(paginatedObj?.results)
    ? paginatedObj.results
    : Array.isArray(paginatedObj?.items)
    ? paginatedObj.items
    : [];

  // استخراج إجمالي السجلات: ترويسة X-Total-Count أو items (في json-server v1) أو count (في Django)
  const totalCount = headerTotal
    ? Number(headerTotal)
    : typeof paginatedObj?.items === 'number'
    ? paginatedObj.items
    : typeof paginatedObj?.count === 'number'
    ? paginatedObj.count
    : items.length;

  return { items, totalCount };
}