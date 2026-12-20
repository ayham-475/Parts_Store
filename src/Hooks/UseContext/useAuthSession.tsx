'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '../../features/auth/services/user.service';
import {
  AccountStatus,
  AppRole,
  PermissionKey,
  StoreStaffRole,
  getDefaultHomeRoute,
  resolveUserPermissions,
} from '../../features/auth/permissions';

export interface SessionUser {
  id: number | string;
  full_name: string;
  phone: string;
  email?: string | null;
  user_Role?: Exclude<AppRole, 'guest'>;
  user_role?: Exclude<AppRole, 'guest'>;
  status?: AccountStatus;
  city?: string;
}

export interface SessionStore {
  id: number | string;
  user_id: number | string;
  store_name: string;
  slug: string;
  status?: AccountStatus;
  trust_score?: number;
  is_store_verified?: boolean;
}

export interface SetSessionInput {
  user: SessionUser;
  token: string;
  store?: SessionStore | null;
  staffRole?: StoreStaffRole;
}

export interface ResolvedPermissionsMap {
  canSeeRetailPrices: boolean;
  canManagePersonalGarage: boolean;
  canPlaceOrder: boolean;
  canViewMyOrders: boolean;
  canAccessSellerWorkspace: boolean;
  canViewInventory: boolean;
  canCreateInventory: boolean;
  canEditInventoryLocation: boolean;
  canEditInventoryPrices: boolean;
  canDeleteInventory: boolean;
  canViewCostAndProfit: boolean;
  canManageSellerOrders: boolean;
  canViewFinancialReports: boolean;
  canManageStoreSettings: boolean;
  canManageStoreStaff: boolean;
  canAccessAdminPanel: boolean;
}

interface AuthSessionContextValue {
  user: SessionUser | null;
  store: SessionStore | null;
  role: AppRole;
  staffRole: StoreStaffRole;
  accountStatus: AccountStatus;
  isAuthenticated: boolean;
  isLoading: boolean;
  permissions: ResolvedPermissionsMap;
  can: (permission: PermissionKey) => boolean;
  canAny: (permissions: PermissionKey[]) => boolean;
  hasRole: (roles: AppRole | AppRole[]) => boolean;
  homeRoute: string;
  setAuthSession: (payload: SetSessionInput) => void;
  updateSessionStore: (patch: Partial<SessionStore>) => void;
  clearAuthSession: () => Promise<void>;
}

const STORAGE_KEYS = {
  token: 'access_token',
  user: 'current_user',
  store: 'current_store',
  staffRole: 'current_staff_role',
} as const;

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw || raw === 'undefined' || raw === 'null') return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeSessionCookies(token: string, role: AppRole) {
  if (typeof document === 'undefined') return;
  const maxAge = 60 * 60 * 24 * 7;
  document.cookie = `ghyar_token=${encodeURIComponent(token)}; path=/; max-age=${maxAge}; SameSite=Lax`;
  document.cookie = `ghyar_role=${encodeURIComponent(role)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function clearSessionCookies() {
  if (typeof document === 'undefined') return;
  document.cookie = 'ghyar_token=; path=/; max-age=0; SameSite=Lax';
  document.cookie = 'ghyar_role=; path=/; max-age=0; SameSite=Lax';
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [store, setStore] = useState<SessionStore | null>(null);
  const [staffRole, setStaffRole] = useState<StoreStaffRole>('owner');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const hydrateSession = useCallback(() => {
    try {
      const token = localStorage.getItem(STORAGE_KEYS.token);
      const parsedUser = safeParseJson<SessionUser>(
        localStorage.getItem(STORAGE_KEYS.user)
      );

      if (!parsedUser || !token) {
        setUser(null);
        setStore(null);
        setStaffRole('owner');
        clearSessionCookies();
        return;
      }

      const resolvedRole: AppRole =
        parsedUser.user_Role || parsedUser.user_role || 'customer';

      setUser(parsedUser);
      writeSessionCookies(token, resolvedRole);

      setStore(
        safeParseJson<SessionStore>(localStorage.getItem(STORAGE_KEYS.store))
      );

      const savedStaffRole = localStorage.getItem(STORAGE_KEYS.staffRole);
      const validStaffRoles: StoreStaffRole[] = [
        'owner',
        'accountant',
        'warehouse_manager',
        'picker',
      ];
      setStaffRole(
        savedStaffRole && validStaffRoles.includes(savedStaffRole as StoreStaffRole)
          ? (savedStaffRole as StoreStaffRole)
          : 'owner'
      );
    } catch {
      setUser(null);
      setStore(null);
      clearSessionCookies();
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateSession();

    window.addEventListener('ghyar-auth-changed', hydrateSession);
    window.addEventListener('storage', hydrateSession);
    return () => {
      window.removeEventListener('ghyar-auth-changed', hydrateSession);
      window.removeEventListener('storage', hydrateSession);
    };
  }, [hydrateSession]);

  const setAuthSession = useCallback((payload: SetSessionInput) => {
    const resolvedRole: AppRole =
      payload.user.user_Role || payload.user.user_role || 'customer';
    const resolvedStaffRole: StoreStaffRole = payload.staffRole || 'owner';

    localStorage.setItem(STORAGE_KEYS.token, payload.token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(payload.user));
    localStorage.setItem(STORAGE_KEYS.staffRole, resolvedStaffRole);

    if (payload.store) {
      localStorage.setItem(STORAGE_KEYS.store, JSON.stringify(payload.store));
    } else {
      localStorage.removeItem(STORAGE_KEYS.store);
    }

    writeSessionCookies(payload.token, resolvedRole);

    setUser(payload.user);
    setStore(payload.store ?? null);
    setStaffRole(resolvedStaffRole);

    window.dispatchEvent(new Event('ghyar-auth-changed'));
  }, []);

  const updateSessionStore = useCallback((patch: Partial<SessionStore>) => {
    setStore((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      localStorage.setItem(STORAGE_KEYS.store, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearAuthSession = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // استمرار تنظيف الجلسة محلياً
    }

    const keysToRemove: string[] = [
      STORAGE_KEYS.token,
      STORAGE_KEYS.user,
      STORAGE_KEYS.store,
      STORAGE_KEYS.staffRole,
      'ghyar_merchant_session_v1',
      'ghyar_active_vehicle_id',
    ];
    keysToRemove.forEach((key) => localStorage.removeItem(key));
    sessionStorage.clear();
    clearSessionCookies();

    setUser(null);
    setStore(null);
    setStaffRole('owner');

    window.dispatchEvent(new Event('ghyar-auth-changed'));
    router.replace('/login');
  }, [router]);

  const value = useMemo<AuthSessionContextValue>(() => {
    const role: AppRole = user
      ? user.user_Role || user.user_role || 'customer'
      : 'guest';

    const accountStatus: AccountStatus =
      user?.status === 'suspended'
        ? 'suspended'
        : role === 'seller' && store?.status
        ? store.status
        : user?.status || 'active';

    const permissionSet = resolveUserPermissions(
      role,
      staffRole,
      accountStatus
    );

    const can = (permission: PermissionKey) => permissionSet.has(permission);
    const canAny = (perms: PermissionKey[]) =>
      perms.some((p) => permissionSet.has(p));

    const permissions: ResolvedPermissionsMap = {
      canSeeRetailPrices: can('view:retail_prices'),
      canManagePersonalGarage: can('manage:personal_garage'),
      canPlaceOrder: can('place:order'),
      canViewMyOrders: can('view:my_orders'),
      canAccessSellerWorkspace: can('access:seller_workspace'),
      canViewInventory: can('view:inventory'),
      canCreateInventory: can('create:inventory'),
      canEditInventoryLocation: can('edit:inventory_location'),
      canEditInventoryPrices: can('edit:inventory_prices'),
      canDeleteInventory: can('delete:inventory'),
      canViewCostAndProfit: can('view:cost_and_profit'),
      canManageSellerOrders: can('manage:seller_orders'),
      canViewFinancialReports: can('view:financial_reports'),
      canManageStoreSettings: can('manage:store_settings'),
      canManageStoreStaff: can('manage:store_staff'),
      canAccessAdminPanel: can('access:admin_panel'),
    };

    const homeRoute = getDefaultHomeRoute(role, {
      hasStoreProfile: role === 'seller' ? Boolean(store) : undefined,
    });

    return {
      user,
      store,
      role,
      staffRole,
      accountStatus,
      isAuthenticated: Boolean(user),
      isLoading,
      permissions,
      can,
      canAny,
      hasRole: (roles) =>
        Array.isArray(roles) ? roles.includes(role) : role === roles,
      homeRoute,
      setAuthSession,
      updateSessionStore,
      clearAuthSession,
    };
  }, [
    user,
    store,
    staffRole,
    isLoading,
    setAuthSession,
    updateSessionStore,
    clearAuthSession,
  ]);

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession(): AuthSessionContextValue {
  const context = useContext(AuthSessionContext);
  if (!context) {
    throw new Error('يجب استخدام useAuthSession داخل AuthSessionProvider');
  }
  return context;
}
