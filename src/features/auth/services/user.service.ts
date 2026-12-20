import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import {
  clearLoginFailures,
  checkLoginRateLimit,
  generateSessionToken,
  hashPassword,
  recordLoginFailure,
  verifyPassword,
} from '../../../lib/security/crypto';
import {
  sanitizeEmail,
  sanitizeText,
  sanitizeUserForSession,
  sanitizeYemenPhone,
} from '../../../lib/security/sanitize';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  RegisterResponseStore,
  AuthResponsestore,
} from '../types/auth';
import type { User } from '../types/user';

export const authService = {
  // ==========================================
  // 1. تسجيل الدخول الآمن (Login + Rate Limit + Password Verification)
  // ==========================================
  async login(data: LoginRequest): Promise<AuthResponse> {
    type UserWithPassword = User & {
      password?: string;
      password_hash?: string;
      user_Role?: 'customer' | 'seller' | 'workshop' | 'admin';
      user_role?: 'customer' | 'seller' | 'workshop' | 'admin';
    };

    const cleanPhone = sanitizeYemenPhone(data.phone);
    if (!cleanPhone) {
      throw new Error('يرجى إدخال رقم جوال يمني صحيح.');
    }

    const rateCheck = checkLoginRateLimit(cleanPhone);
    if (!rateCheck.allowed) {
      throw new Error(
        `تم تجاوز عدد المحاولات المسموح بها. يرجى الانتظار ${rateCheck.remainingSeconds} ثانية والمحاولة مجدداً.`
      );
    }

    try {
      const users = await apiRequest<UserWithPassword[]>(
        `${API_ENDPOINTS.users}?phone=${encodeURIComponent(cleanPhone)}`
      );
      const user = (Array.isArray(users) ? users : []).find(
        (u) => sanitizeYemenPhone(u.phone) === cleanPhone
      );

      if (!user) {
        recordLoginFailure(cleanPhone);
        throw new Error('رقم الهاتف غير مسجل في النظام.');
      }

      if (user.status === 'suspended') {
        throw new Error('هذا الحساب موقوف حالياً. يرجى مراجعة الإدارة.');
      }

      const storedSecret = user.password_hash || user.password;
      const isPasswordValid = await verifyPassword(data.password, storedSecret);
      if (!isPasswordValid) {
        recordLoginFailure(cleanPhone);
        throw new Error('كلمة المرور غير صحيحة.');
      }

      clearLoginFailures(cleanPhone);

      const resolvedRole = user.user_role || user.user_Role || 'customer';
      let store: RegisterResponseStore | null = null;
      let workshop: Record<string, unknown> | null = null;

      if (resolvedRole === 'seller') {
        const stores = await apiRequest<RegisterResponseStore[]>(
          `${API_ENDPOINTS.stores}?user_id=${encodeURIComponent(String(user.id))}`
        );
        store =
          (Array.isArray(stores) ? stores : []).find(
            (s) => String(s.user_id) === String(user.id)
          ) ?? null;
      } else if (resolvedRole === 'workshop') {
        const workshops = await apiRequest<Record<string, unknown>[]>(
          `${API_ENDPOINTS.workshops}?user_id=${encodeURIComponent(String(user.id))}`
        ).catch(() => []);
        workshop =
          (Array.isArray(workshops) ? workshops : []).find(
            (w) => String(w.user_id) === String(user.id)
          ) ?? null;
      }

      const safeUser = sanitizeUserForSession(
        user as unknown as Record<string, unknown>
      ) as unknown as User;

      return {
        user: safeUser,
        store,
        workshop,
        staffRole: 'owner',
        token: generateSessionToken(user.id),
      };
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new Error(error.message || 'فشل تسجيل الدخول. تحقق من بياناتك.');
      }
      throw new Error('فشل تسجيل الدخول. تحقق من بياناتك.');
    }
  },

  // ==========================================
  // 2. تسجيل الخروج وإبطال الجلسة في الخادم
  // ==========================================
  async logout(): Promise<void> {
    try {
      const token =
        typeof window !== 'undefined'
          ? localStorage.getItem('access_token')
          : null;
      if (!token) return;

      await apiRequest('auth/logout', { method: 'POST' });
    } catch {
      // متابعة التنظيف المحلي دائماً حتى لو كان المسار غير مفعل في json-server
    }
  },

  // ==========================================
  // 3. إنشاء حساب جديد مع تجزئة كلمة المرور ومنع التكرار
  // ==========================================
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const cleanPhone = sanitizeYemenPhone(data.phone);
    if (!cleanPhone) {
      throw new Error('رقم الجوال غير صالح.');
    }

    const existingUsers = await apiRequest<User[]>(
      `${API_ENDPOINTS.users}?phone=${encodeURIComponent(cleanPhone)}`
    ).catch(() => []);

    if (
      Array.isArray(existingUsers) &&
      existingUsers.some((u) => sanitizeYemenPhone(u.phone) === cleanPhone)
    ) {
      throw new Error('رقم الجوال مسجل مسبقاً. يمكنك تسجيل الدخول مباشرة.');
    }

    const rawRole =
      data.user_Role ||
      (data as unknown as Record<string, string>).user_role ||
      data.user_type ||
      'customer';

    const normalizedRole =
      rawRole === 'store'
        ? 'seller'
        : rawRole === 'workshop' || rawRole === 'seller'
        ? rawRole
        : 'customer';

    const hashedPassword = await hashPassword(data.password);
    const now = new Date().toISOString();

    const newUserPayload = {
      phone: cleanPhone,
      password: hashedPassword,
      password_hash: hashedPassword,
      full_name: sanitizeText(data.full_name, 120),
      user_role: normalizedRole,
      city: sanitizeText(data.city || 'صنعاء (أمانة العاصمة)', 80),
      status: 'active',
      email: sanitizeEmail(data.email),
      phone_verified_at: now,
      two_factor_enabled: false,
      login_alerts_enabled: true,
      created_at: now,
      updated_at: now,
    };

    const createdUser = await apiRequest<User & { password?: string }>(
      API_ENDPOINTS.users,
      {
        method: 'POST',
        body: JSON.stringify(newUserPayload),
      }
    );

    const safeUser = sanitizeUserForSession(
      createdUser as unknown as Record<string, unknown>
    ) as unknown as User;

    return {
      user: safeUser,
      token: generateSessionToken(createdUser.id),
    };
  },

  // ==========================================
  // 4. تسجيل معرض / متجر مفروشات جديد + تأسيس محفظته المالية
  // ==========================================
  async registerStore(data: RegisterResponseStore): Promise<AuthResponsestore> {
    const now = new Date().toISOString();

    const generatedSlug =
      data.slug ||
      (data.store_name
        ? data.store_name
            .trim()
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w\u0600-\u06FF-]/g, '') +
          '-' +
          Math.floor(1000 + Math.random() * 9000)
        : 'showroom-' + Date.now());

    const workingHoursStr =
      typeof data.working_hours_json === 'string'
        ? data.working_hours_json
        : JSON.stringify(
            data.working_hours_json || {
              mode: 'double_shift',
              days: 'السبت - الخميس',
              from: '09:00',
              to: '13:30',
              eveningFrom: '16:00',
              eveningTo: '22:00',
            }
          );

    const newStorePayload = {
      user_id: data.user_id,
      store_name: sanitizeText(data.store_name, 120),
      slug: sanitizeText(generatedSlug, 120),
      logo_url: data.logo_url || '',
      city_id: data.city_id || 1,
      address_text: sanitizeText(data.address_text || '', 250),
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      whatsapp_number: sanitizeYemenPhone(data.whatsapp_number || ''),
      is_whatsapp_verified: Boolean(data.is_whatsapp_verified),
      is_business_verified: false,
      is_store_verified: false,
      tax_number: sanitizeText(data.tax_number || '', 40),
      cr_expiry_date: data.cr_expiry_date || null,
      trust_score: 5.0,
      working_hours_json: workingHoursStr,
      delivery_offered: data.delivery_offered ?? true,
      avg_response_time: 15,
      commission_rate: 5.0,
      bank_iban: sanitizeText(data.bank_iban || '', 60),
      return_policy_days: data.return_policy_days ?? 7,
      supported_brands: Array.isArray(data.supported_brands)
        ? data.supported_brands
        : [],
      is_accepting_orders: true,
      is_vacation_mode: false,
      vacation_message:
        'المعرض في إجازة مؤقتة حالياً، سنعود لاستقبال طلباتكم قريباً.',
      created_at: now,
      updated_at: now,
    };

    const createdStore = await apiRequest<RegisterResponseStore>(
      API_ENDPOINTS.stores,
      {
        method: 'POST',
        body: JSON.stringify(newStorePayload),
      }
    );

    // إنشاء محفظة مالية تلقائية للمعرض الجديد
    if (createdStore?.id) {
      await apiRequest(API_ENDPOINTS.vendorWallets, {
        method: 'POST',
        body: JSON.stringify({
          store_id: createdStore.id,
          available_balance_yer: 0,
          escrow_balance_yer: 0,
          locked_for_payout_yer: 0,
          total_earned_yer: 0,
          status: 'active',
          created_at: now,
          updated_at: now,
        }),
      }).catch(() => null);
    }

    return {
      store: createdStore,
      token: generateSessionToken(data.user_id),
    };
  },
};
