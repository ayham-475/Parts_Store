import { apiRequest } from '../../../../lib/api/client';
import { API_ENDPOINTS } from '../../../../lib/api/endpoints';
import {
  DEFAULT_NOTIFICATION_PREFS,
  LegalFinanceSettingsPayload,
  NotificationPreferences,
  OperationsSettingsPayload,
  SellerAccountEntity,
  StaffRoleType,
  StoreSettingsEntity,
  StoreStaffMember,
  WorkingHoursConfig,
} from '../types';

export function parseWorkingHours(raw?: string): WorkingHoursConfig {
  const fallback: WorkingHoursConfig = {
    mode: 'double_shift',
    days: 'السبت - الخميس',
    from: '08:00',
    to: '13:00',
    eveningFrom: '16:00',
    eveningTo: '21:00',
  };

  if (!raw) return fallback;
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return {
      mode: parsed?.mode === 'single_shift' ? 'single_shift' : 'double_shift',
      days: String(parsed?.days || fallback.days),
      from: String(parsed?.from || fallback.from),
      to: String(parsed?.to || fallback.to),
      eveningFrom: parsed?.eveningFrom
        ? String(parsed.eveningFrom)
        : fallback.eveningFrom,
      eveningTo: parsed?.eveningTo
        ? String(parsed.eveningTo)
        : fallback.eveningTo,
    };
  } catch {
    return fallback;
  }
}

function getLocalStaffKey(storeId: string | number) {
  return `ghyar_store_staff_${storeId}`;
}

export const SellerSettingsService = {
  /** 1. جلب بيانات المتجر وحساب المالك والطاقم بالتوازي */
  async loadWorkspaceSettings(
    userId: string | number,
    storeId?: string | number | null
  ): Promise<{
    store: StoreSettingsEntity;
    account: SellerAccountEntity;
    staff: StoreStaffMember[];
  } | null> {
    const [account, store] = await Promise.all([
      apiRequest<SellerAccountEntity>(
        `${API_ENDPOINTS.users}/${encodeURIComponent(String(userId))}`,
        { method: 'GET' }
      ).catch(() => null),
      storeId
        ? apiRequest<StoreSettingsEntity>(
            `${API_ENDPOINTS.stores}/${encodeURIComponent(String(storeId))}`,
            { method: 'GET' }
          ).catch(() => null)
        : apiRequest<StoreSettingsEntity[]>(
            `${API_ENDPOINTS.stores}?user_id=${encodeURIComponent(String(userId))}`,
            { method: 'GET' }
          )
            .then((list) =>
              Array.isArray(list) && list.length > 0 ? list[0] : null
            )
            .catch(() => null),
    ]);

    if (!account || !store) return null;

    // جلب طاقم المتجر من store_staff إن توفر في السيرفر، وإلا من التخزين المحلي
    let staff: StoreStaffMember[] = [];
    try {
      const remoteStaff = await apiRequest<StoreStaffMember[]>(
        `/store_staff?store_id=${encodeURIComponent(String(store.id))}`,
        { method: 'GET' }
      );
      if (Array.isArray(remoteStaff) && remoteStaff.length > 0) {
        staff = remoteStaff;
      }
    } catch {
      const cached = localStorage.getItem(getLocalStaffKey(store.id));
      if (cached) {
        try {
          staff = JSON.parse(cached);
        } catch {
          staff = [];
        }
      }
    }

    // ضمان وجود المالك دائماً في قائمة الفريق
    if (!staff.some((m) => String(m.user_id) === String(account.id))) {
      staff = [
        {
          id: `owner-${account.id}`,
          store_id: store.id,
          user_id: account.id,
          role: 'owner',
          is_active: true,
          full_name: account.full_name,
          phone: account.phone,
          created_at: account.created_at || new Date().toISOString(),
        },
        ...staff,
      ];
    }

    return {
      account,
      store: {
        ...store,
        is_vacation_mode: Boolean(store.is_vacation_mode),
        vacation_message:
          store.vacation_message ||
          'المتجر في إجازة مؤقتة حالياً، سنعود لاستقبال طلباتكم قريباً.',
        notification_preferences:
          store.notification_preferences || DEFAULT_NOTIFICATION_PREFS,
      },
      staff,
    };
  },

  /** 2. حفظ إعدادات التشغيل وساعات العمل */
  async updateOperations(
    storeId: string | number,
    payload: OperationsSettingsPayload
  ): Promise<StoreSettingsEntity> {
    return apiRequest<StoreSettingsEntity>(
      `${API_ENDPOINTS.stores}/${encodeURIComponent(String(storeId))}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          ...payload,
          updated_at: new Date().toISOString(),
        }),
      }
    );
  },

  /** 3. حفظ الإعدادات القانونية والمالية */
  async updateLegalAndFinance(
    storeId: string | number,
    payload: LegalFinanceSettingsPayload
  ): Promise<StoreSettingsEntity> {
    return apiRequest<StoreSettingsEntity>(
      `${API_ENDPOINTS.stores}/${encodeURIComponent(String(storeId))}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          ...payload,
          updated_at: new Date().toISOString(),
        }),
      }
    );
  },

  /** 4. حفظ تفضيلات الإشعارات */
  async updateNotifications(
    storeId: string | number,
    preferences: NotificationPreferences
  ): Promise<StoreSettingsEntity> {
    return apiRequest<StoreSettingsEntity>(
      `${API_ENDPOINTS.stores}/${encodeURIComponent(String(storeId))}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          notification_preferences: preferences,
          updated_at: new Date().toISOString(),
        }),
      }
    );
  },

  /** 5. إضافة موظف جديد إلى store_staff */
  async inviteStaffMember(
    storeId: string | number,
    payload: { full_name: string; phone: string; role: StaffRoleType }
  ): Promise<StoreStaffMember> {
    const newMember: StoreStaffMember = {
      id: `stf-${Date.now()}`,
      store_id: storeId,
      user_id: `usr-${Date.now()}`,
      role: payload.role,
      is_active: true,
      full_name: payload.full_name.trim(),
      phone: payload.phone.trim(),
      created_at: new Date().toISOString(),
    };

    try {
      return await apiRequest<StoreStaffMember>('/store_staff', {
        method: 'POST',
        body: JSON.stringify(newMember),
      });
    } catch {
      const key = getLocalStaffKey(storeId);
      const existing: StoreStaffMember[] = JSON.parse(
        localStorage.getItem(key) || '[]'
      );
      localStorage.setItem(key, JSON.stringify([...existing, newMember]));
      return newMember;
    }
  },

  /** 6. تغيير صلاحية أو تجميد موظف (is_active) */
  async updateStaffMember(
    storeId: string | number,
    memberId: string | number,
    patch: Partial<Pick<StoreStaffMember, 'role' | 'is_active'>>
  ): Promise<void> {
    try {
      await apiRequest(`/store_staff/${encodeURIComponent(String(memberId))}`, {
        method: 'PATCH',
        body: JSON.stringify({ ...patch, updated_at: new Date().toISOString() }),
      });
    } catch {
      const key = getLocalStaffKey(storeId);
      const existing: StoreStaffMember[] = JSON.parse(
        localStorage.getItem(key) || '[]'
      );
      const updated = existing.map((m) =>
        String(m.id) === String(memberId) ? { ...m, ...patch } : m
      );
      localStorage.setItem(key, JSON.stringify(updated));
    }
  },

  /** 7. تحديث بيانات الحساب الشخصي وإعدادات الأمان */
  async updateAccountProfile(
    userId: string | number,
    payload: Partial<
      Pick<
        SellerAccountEntity,
        'full_name' | 'email' | 'two_factor_enabled' | 'login_alerts_enabled'
      >
    >
  ): Promise<SellerAccountEntity> {
    return apiRequest<SellerAccountEntity>(
      `${API_ENDPOINTS.users}/${encodeURIComponent(String(userId))}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          ...payload,
          updated_at: new Date().toISOString(),
        }),
      }
    );
  },

  /** 8. تغيير كلمة المرور مع التحقق من الحالية */
  async changePassword(
    userId: string | number,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await apiRequest<SellerAccountEntity>(
      `${API_ENDPOINTS.users}/${encodeURIComponent(String(userId))}`,
      { method: 'GET' }
    );

    if (user.password && user.password !== currentPassword) {
      throw new Error('كلمة المرور الحالية غير صحيحة، يرجى التحقق منها.');
    }

    await apiRequest(
      `${API_ENDPOINTS.users}/${encodeURIComponent(String(userId))}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          password: newPassword,
          updated_at: new Date().toISOString(),
        }),
      }
    );
  },
};