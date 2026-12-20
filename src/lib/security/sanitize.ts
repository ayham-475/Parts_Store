/**
 * أدوات التعقيم والتحقق من المدخلات لمنع ثغرات XSS و Injection وتلاعب القيم المالية
 */

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function sanitizeText(input: unknown, maxLength = 500): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeRichNote(input: unknown, maxLength = 2000): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/javascript:/gi, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeYemenPhone(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\D/g, '')
    .replace(/^(00967|967|0)/, '')
    .slice(0, 9);
}

export function isValidYemenPhone(raw: unknown): boolean {
  const clean = sanitizeYemenPhone(raw);
  return /^7[01378]\d{7}$/.test(clean);
}

export function sanitizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase().slice(0, 160);
  if (!trimmed) return null;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailRegex.test(trimmed) ? trimmed : null;
}

export function sanitizePositiveNumber(
  value: unknown,
  fallback = 0,
  max = 100_000_000
): number {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.min(num, max);
}

export function sanitizePositiveInt(
  value: unknown,
  fallback = 1,
  max = 10_000
): number {
  const num = Math.floor(Number(value));
  if (!Number.isFinite(num) || num < 1) return fallback;
  return Math.min(num, max);
}

export function isSafeHttpOrLocalUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeImageUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('data:image/')) {
    // السماح فقط بالصور الآمنة ومنع data:image/svg+xml من المرفوعات الخارجية التي قد تحوي سكريبت
    return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(
      trimmed
    );
  }
  return isSafeHttpOrLocalUrl(trimmed);
}

export function isSafeRedirectPath(path: unknown): path is string {
  if (typeof path !== 'string') return false;
  const trimmed = path.trim();
  return (
    trimmed.startsWith('/') &&
    !trimmed.startsWith('//') &&
    !trimmed.startsWith('/\\') &&
    !trimmed.toLowerCase().includes('javascript:') &&
    trimmed !== '/login' &&
    trimmed !== '/register'
  );
}

export function stripDangerousKeys<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((item) => stripDangerousKeys(item)) as unknown as T;
  }
  if (obj && typeof obj === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (!DANGEROUS_KEYS.has(k)) {
        clean[k] = stripDangerousKeys(v);
      }
    }
    return clean as T;
  }
  return obj;
}

/**
 * تجريد كائن المستخدم من أي حقول حساسة مثل كلمة المرور قبل حفظه في المتصفح
 */
export function sanitizeUserForSession<T extends Record<string, unknown>>(
  user: T
): Omit<T, 'password' | 'password_hash'> {
  if (!user || typeof user !== 'object') {
    return user;
  }
  const clone = { ...user } as Record<string, unknown>;
  delete clone.password;
  delete clone.password_hash;
  return clone as Omit<T, 'password' | 'password_hash'>;
}
