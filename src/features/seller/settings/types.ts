export type SettingsTabId =
  | 'operations'
  | 'legal_finance'
  | 'team'
  | 'notifications'
  | 'security';

export type StaffRoleType =
  | 'owner'
  | 'accountant'
  | 'warehouse_manager'
  | 'picker';

export interface WorkingHoursConfig {
  mode: 'single_shift' | 'double_shift';
  days: string;
  from: string;
  to: string;
  eveningFrom?: string;
  eveningTo?: string;
}

export interface OperationsSettingsPayload {
  is_vacation_mode: boolean;
  vacation_message: string;
  delivery_offered: boolean;
  avg_response_time: number;
  return_policy_days: number;
  working_hours_json: string;
}

export interface LegalFinanceSettingsPayload {
  tax_number: string;
  cr_expiry_date: string;
  bank_iban: string;
  bank_name: string;
  account_holder_name: string;
}

export interface StoreSettingsEntity {
  id: string | number;
  user_id: string | number;
  store_name: string;
  slug?: string;
  is_whatsapp_verified: boolean;
  is_business_verified: boolean;
  is_store_verified: boolean;
  tax_number: string;
  cr_expiry_date: string;
  bank_iban: string;
  bank_name?: string;
  account_holder_name?: string;
  commission_rate: number;
  working_hours_json: string;
  delivery_offered: boolean;
  avg_response_time: number;
  return_policy_days: number;
  is_vacation_mode?: boolean;
  vacation_message?: string;
  notification_preferences?: NotificationPreferences;
  updated_at?: string;
}

export interface SellerAccountEntity {
  id: string | number;
  full_name: string;
  phone: string;
  email: string | null;
  password?: string;
  city?: string;
  two_factor_enabled?: boolean;
  login_alerts_enabled?: boolean;
  created_at?: string;
}

export interface StoreStaffMember {
  id: string | number;
  store_id: string | number;
  user_id: string | number;
  role: StaffRoleType;
  is_active: boolean;
  full_name: string;
  phone: string;
  created_at: string;
}

export interface NotificationChannelPref {
  in_app: boolean;
  whatsapp: boolean;
  sms: boolean;
}

export interface NotificationPreferences {
  new_orders: NotificationChannelPref;
  rfq_requests: NotificationChannelPref;
  low_stock: NotificationChannelPref;
  payouts_finance: NotificationChannelPref;
  quiet_hours_enabled: boolean;
  quiet_from: string;
  quiet_to: string;
}

export interface ActiveSessionDevice {
  id: string;
  device_name: string;
  browser: string;
  location: string;
  ip_address: string;
  last_active: string;
  is_current: boolean;
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  new_orders: { in_app: true, whatsapp: true, sms: true },
  rfq_requests: { in_app: true, whatsapp: true, sms: false },
  low_stock: { in_app: true, whatsapp: false, sms: false },
  payouts_finance: { in_app: true, whatsapp: true, sms: true },
  quiet_hours_enabled: false,
  quiet_from: '23:00',
  quiet_to: '07:00',
};