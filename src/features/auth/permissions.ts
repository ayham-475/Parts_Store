export type AppRole = 'guest' | 'customer' | 'workshop' | 'seller' | 'admin';

export type StoreStaffRole =
  | 'owner'
  | 'accountant'
  | 'warehouse_manager'
  | 'picker';

export type AccountStatus =
  | 'active'
  | 'draft'
  | 'pending_review'
  | 'rejected'
  | 'suspended';

export type PermissionKey =
  // صلاحيات التصفح والشراء (B2C & B2B للمشاريع والمصممين)
  | 'view:retail_prices'
  | 'view:b2b_prices'
  | 'manage:personal_garage'
  | 'manage:workshop_vehicles'
  | 'create:rfq'
  | 'create:bulk_rfq'
  | 'place:order'
  | 'view:my_orders'
  // صلاحيات إدارة المعرض/المصنع والمستودعات (Seller & Staff)
  | 'access:seller_workspace'
  | 'view:inventory'
  | 'create:inventory'
  | 'edit:inventory_location'
  | 'edit:inventory_prices'
  | 'delete:inventory'
  | 'view:cost_and_profit'
  | 'manage:seller_orders'
  | 'respond:rfq_quotes'
  | 'view:financial_reports'
  | 'manage:store_settings'
  | 'manage:store_staff'
  // صلاحيات الإدارة العليا
  | 'access:admin_panel';

// 1. صلاحيات الأدوار الأساسية
const BASE_ROLE_PERMISSIONS: Record<AppRole, PermissionKey[]> = {
  guest: ['view:retail_prices'],
  customer: [
    'view:retail_prices',
    'manage:personal_garage',
    'create:rfq',
    'place:order',
    'view:my_orders',
  ],
  workshop: [
    'view:retail_prices',
    'view:b2b_prices',
    'manage:workshop_vehicles',
    'create:rfq',
    'create:bulk_rfq',
    'place:order',
    'view:my_orders',
  ],
  seller: ['access:seller_workspace'],
  admin: ['access:admin_panel'],
};

// 2. صلاحيات موظفي المعرض (جدول store_staff)
const STORE_STAFF_PERMISSIONS: Record<StoreStaffRole, PermissionKey[]> = {
  owner: [
    'view:inventory',
    'create:inventory',
    'edit:inventory_location',
    'edit:inventory_prices',
    'delete:inventory',
    'view:cost_and_profit',
    'manage:seller_orders',
    'respond:rfq_quotes',
    'view:financial_reports',
    'manage:store_settings',
    'manage:store_staff',
  ],
  accountant: [
    'view:inventory',
    'edit:inventory_prices',
    'view:cost_and_profit',
    'view:financial_reports',
  ],
  warehouse_manager: [
    'view:inventory',
    'create:inventory',
    'edit:inventory_location',
    'manage:seller_orders',
  ],
  picker: ['view:inventory', 'manage:seller_orders'],
};

/** حساب مجموعة الصلاحيات الفعلية للمستخدم */
export function resolveUserPermissions(
  role: AppRole,
  staffRole: StoreStaffRole = 'owner',
  accountStatus: AccountStatus = 'active'
): Set<PermissionKey> {
  if (accountStatus === 'suspended' || accountStatus === 'rejected') {
    return new Set<PermissionKey>();
  }

  const permissions = new Set<PermissionKey>(BASE_ROLE_PERMISSIONS[role] ?? []);

  if (role === 'seller') {
    const staffPerms = STORE_STAFF_PERMISSIONS[staffRole] ?? [];
    staffPerms.forEach((p) => permissions.add(p));
  }

  return permissions;
}

/** تحديد الصفحة الرئيسية الافتراضية لكل دور */
export function getDefaultHomeRoute(
  role: AppRole,
  options?: { hasStoreProfile?: boolean; hasWorkshopProfile?: boolean }
): string {
  switch (role) {
    case 'seller':
      return options?.hasStoreProfile === false ? '/register' : '/dashboard';
    case 'workshop':
      return options?.hasWorkshopProfile === false ? '/workshop' : '/workshop';
    case 'customer':
      return '/client';
    case 'admin':
      return '/dashboard';
    case 'guest':
    default:
      return '/';
  }
}
