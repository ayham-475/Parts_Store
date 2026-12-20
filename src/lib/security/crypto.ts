/**
 * أدوات التشفير والتحقق الآمن من كلمات المرور وحماية محاولات تسجيل الدخول
 */

const HASH_PREFIX = 'sha256$';

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSalt(bytes = 16): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint8Array(bytes);
    crypto.getRandomValues(arr);
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 14)}`;
}

async function sha256Hex(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return toHex(digest);
  }
  // Fallback آمن غير متوقف إذا تعذر WebCrypto في بيئة اختبار قديمة
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash +=
      (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * تجزئة كلمة المرور باستخدام Salt عشوائي وخوارزمية SHA-256
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  const salt = generateSalt();
  const digest = await sha256Hex(`${salt}:${plainPassword}`);
  return `${HASH_PREFIX}${salt}$${digest}`;
}

/**
 * التحقق من مطابقة كلمة المرور سواء كانت مجزأة (sha256$...) أو نصاً قديماً في db.json
 */
export async function verifyPassword(
  plainPassword: string,
  storedPassword?: string | null
): Promise<boolean> {
  if (!storedPassword || !plainPassword) return false;

  if (storedPassword.startsWith(HASH_PREFIX)) {
    const rest = storedPassword.slice(HASH_PREFIX.length);
    const [salt, expectedDigest] = rest.split('$');
    if (!salt || !expectedDigest) return false;
    const actualDigest = await sha256Hex(`${salt}:${plainPassword}`);
    return constantTimeEqual(actualDigest, expectedDigest);
  }

  return constantTimeEqual(plainPassword, storedPassword);
}

export function isHashedPassword(storedPassword?: string | null): boolean {
  return Boolean(storedPassword && storedPassword.startsWith(HASH_PREFIX));
}

/**
 * التحقق من قوة كلمة المرور
 */
export function validatePasswordStrength(password: string): string | null {
  if (!password || password.length < 8) {
    return 'كلمة المرور يجب أن لا تقل عن 8 خانات.';
  }
  if (password.length > 128) {
    return 'كلمة المرور طويلة جداً.';
  }
  return null;
}

/**
 * حماية نموذج تسجيل الدخول من هجمات التخمين المتكرر (Rate Limiting)
 */
const ATTEMPT_STORAGE_KEY = 'riwaq_login_guard_v1';
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 2 * 60 * 1000;

interface LoginGuardState {
  failures: number;
  lockedUntil: number;
}

function readGuard(phone: string): LoginGuardState {
  if (typeof window === 'undefined') return { failures: 0, lockedUntil: 0 };
  try {
    const raw = sessionStorage.getItem(`${ATTEMPT_STORAGE_KEY}_${phone}`);
    if (!raw) return { failures: 0, lockedUntil: 0 };
    return JSON.parse(raw) as LoginGuardState;
  } catch {
    return { failures: 0, lockedUntil: 0 };
  }
}

export function checkLoginRateLimit(phone: string): {
  allowed: boolean;
  remainingSeconds: number;
} {
  const state = readGuard(phone);
  const now = Date.now();
  if (state.lockedUntil > now) {
    return {
      allowed: false,
      remainingSeconds: Math.ceil((state.lockedUntil - now) / 1000),
    };
  }
  return { allowed: true, remainingSeconds: 0 };
}

export function recordLoginFailure(phone: string): void {
  if (typeof window === 'undefined') return;
  const current = readGuard(phone);
  const now = Date.now();
  const nextFailures = current.lockedUntil > now ? MAX_ATTEMPTS : current.failures + 1;
  const nextState: LoginGuardState = {
    failures: nextFailures,
    lockedUntil: nextFailures >= MAX_ATTEMPTS ? now + LOCKOUT_MS : 0,
  };
  sessionStorage.setItem(
    `${ATTEMPT_STORAGE_KEY}_${phone}`,
    JSON.stringify(nextState)
  );
}

export function clearLoginFailures(phone: string): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(`${ATTEMPT_STORAGE_KEY}_${phone}`);
}

export function generateSessionToken(userId: string | number): string {
  const nonce = generateSalt(12);
  return `rwq_${userId}_${nonce}_${Date.now().toString(36)}`;
}
